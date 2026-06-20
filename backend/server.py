import os
import jwt
import bcrypt
import logging
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import List, Optional
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr

# Load env variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Environment configuration
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'test_database')
JWT_SECRET = os.environ.get('JWT_SECRET', 'hibachi-secret-key-12345-supreme-buffet-special')
JWT_ALGORITHM = "HS256"

# Ensure directories exist
os.makedirs("/app/memory", exist_ok=True)

# MongoDB connection
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Initialize FastAPI
app = FastAPI(title="Hibachi Grill & Supreme Buffet API")

# Helper to clean MongoDB docs for JSON serialization
def clean_doc(doc):
    if doc is None:
        return None
    if isinstance(doc, list):
        return [clean_doc(d) for d in doc]
    cleaned = {}
    for k, v in doc.items():
        if k == '_id':
            cleaned['id'] = str(v)
        elif isinstance(v, ObjectId):
            cleaned[k] = str(v)
        elif isinstance(v, datetime):
            cleaned[k] = v.isoformat()
        elif isinstance(v, dict):
            cleaned[k] = clean_doc(v)
        elif isinstance(v, list):
            cleaned[k] = [clean_doc(item) if isinstance(item, (dict, ObjectId)) else item for item in v]
        else:
            cleaned[k] = v
    return cleaned

# Auth Cryptography Utilities
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception as e:
        logger.error(f"Password verification error: {e}")
        return False

def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=60),
        "type": "access"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

# Dependency to get current user from token
async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type"
            )
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found"
            )
        user["id"] = str(user.pop("_id"))
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

# Dependency for admin authorization
async def get_current_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Requires admin privilege"
        )
    return current_user

# Pydantic Schemas
class RegisterSchema(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)

class LoginSchema(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    created_at: str

class MenuItemSchema(BaseModel):
    name: str
    description: str
    price: float
    category: str
    is_vegetarian: bool = False
    image_url: str

class OrderItemSchema(BaseModel):
    menu_item_id: str
    name: str
    quantity: int = Field(..., gt=0)
    price: float

class ReservationCreateSchema(BaseModel):
    guest_name: str
    guest_email: EmailStr
    guest_phone: str
    num_guests: int = Field(..., gt=0, lt=50)
    date: str  # YYYY-MM-DD
    time_slot: str
    special_requests: Optional[str] = ""

class OrderCreateSchema(BaseModel):
    guest_name: str
    guest_email: EmailStr
    guest_phone: str
    items: List[OrderItemSchema]
    total_amount: float
    order_type: str = "takeaway"  # takeaway

class StatusUpdateSchema(BaseModel):
    status: str

# Create API router
api_router = APIRouter(prefix="/api")

# --- AUTH ENDPOINTS ---
@api_router.post("/auth/register")
async def register(response: Response, payload: RegisterSchema):
    email_lower = payload.email.lower().strip()
    existing_user = await db.users.find_one({"email": email_lower})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address already registered"
        )
    
    hashed = hash_password(payload.password)
    user_doc = {
        "name": payload.name,
        "email": email_lower,
        "password_hash": hashed,
        "role": "user",
        "created_at": datetime.now(timezone.utc)
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    # Generate tokens
    access_token = create_access_token(user_id, email_lower, "user")
    refresh_token = create_refresh_token(user_id)
    
    # Set cookies
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "id": user_id,
        "name": payload.name,
        "email": email_lower,
        "role": "user"
    }

@api_router.post("/auth/login")
async def login(response: Response, request: Request, payload: LoginSchema):
    email_lower = payload.email.lower().strip()
    forwarded = request.headers.get("x-forwarded-for", "")
    client_ip = forwarded.split(",")[0].strip() if forwarded else (request.client.host if request.client else "unknown")
    lockout_id = f"{client_ip}:{email_lower}"
    
    # Brute force check (5 failed attempts locks out for 15 mins)
    now = datetime.now(timezone.utc)
    lockout_record = await db.login_attempts.find_one({"identifier": lockout_id})
    if lockout_record:
        if lockout_record.get("attempts", 0) >= 5:
            last_attempt = lockout_record.get("last_attempt", now)
            # handle timezone if it's string vs datetime
            if isinstance(last_attempt, str):
                last_attempt = datetime.fromisoformat(last_attempt)
            
            if now - last_attempt < timedelta(minutes=15):
                minutes_left = int(15 - (now - last_attempt).seconds / 60)
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Too many failed login attempts. Locked out. Try again in {max(1, minutes_left)} minutes."
                )
            else:
                # Expired lockout, reset
                await db.login_attempts.delete_one({"identifier": lockout_id})

    user = await db.users.find_one({"email": email_lower})
    if not user or not verify_password(payload.password, user["password_hash"]):
        # Track failed attempt
        await db.login_attempts.update_one(
            {"identifier": lockout_id},
            {
                "$inc": {"attempts": 1},
                "$set": {"last_attempt": now}
            },
            upsert=True
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Success, clear lockout records
    await db.login_attempts.delete_one({"identifier": lockout_id})
    
    user_id = str(user["_id"])
    role = user.get("role", "user")
    
    access_token = create_access_token(user_id, email_lower, role)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "id": user_id,
        "name": user.get("name", "User"),
        "email": email_lower,
        "role": role
    }

@api_router.post("/auth/logout")
async def logout(response: Response, current_user: dict = Depends(get_current_user)):
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def me(current_user: dict = Depends(get_current_user)):
    return current_user

# --- MENU ENDPOINTS ---
@api_router.get("/menu")
async def get_menu():
    items = await db.menu_items.find({}).to_list(100)
    return clean_doc(items)

@api_router.post("/menu", dependencies=[Depends(get_current_admin)])
async def add_menu_item(item: MenuItemSchema):
    doc = item.model_dump()
    result = await db.menu_items.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    return clean_doc(doc)

# --- RESERVATIONS ENDPOINTS ---
@api_router.post("/reservations")
async def create_reservation(request: Request, payload: ReservationCreateSchema):
    # Try to identify user if logged in (optional reservation check)
    user_id = None
    try:
        user = await get_current_user(request)
        user_id = user["id"]
    except HTTPException:
        pass
    
    reservation_doc = payload.model_dump()
    reservation_doc.update({
        "user_id": user_id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc)
    })
    
    result = await db.reservations.insert_one(reservation_doc)
    reservation_doc["id"] = str(result.inserted_id)
    return clean_doc(reservation_doc)

@api_router.get("/reservations")
async def get_reservations(request: Request):
    user = await get_current_user(request)
    if user["role"] == "admin":
        bookings = await db.reservations.find({}).sort("date", 1).to_list(500)
    else:
        bookings = await db.reservations.find({"user_id": user["id"]}).sort("date", 1).to_list(100)
    return clean_doc(bookings)

@api_router.patch("/reservations/{reservation_id}", dependencies=[Depends(get_current_admin)])
async def update_reservation_status(reservation_id: str, payload: StatusUpdateSchema):
    result = await db.reservations.update_one(
        {"_id": ObjectId(reservation_id)},
        {"$set": {"status": payload.status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return {"message": "Status updated successfully"}

# --- TAKEAWAY ORDER ENDPOINTS ---
@api_router.post("/orders")
async def create_order(request: Request, payload: OrderCreateSchema):
    user_id = None
    try:
        user = await get_current_user(request)
        user_id = user["id"]
    except HTTPException:
        pass
    
    order_doc = payload.model_dump()
    order_doc.update({
        "user_id": user_id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc)
    })
    
    result = await db.orders.insert_one(order_doc)
    order_doc["id"] = str(result.inserted_id)
    return clean_doc(order_doc)

@api_router.get("/orders")
async def get_orders(request: Request):
    user = await get_current_user(request)
    if user["role"] == "admin":
        orders_list = await db.orders.find({}).sort("created_at", -1).to_list(500)
    else:
        orders_list = await db.orders.find({"user_id": user["id"]}).sort("created_at", -1).to_list(100)
    return clean_doc(orders_list)

@api_router.patch("/orders/{order_id}", dependencies=[Depends(get_current_admin)])
async def update_order_status(order_id: str, payload: StatusUpdateSchema):
    result = await db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": payload.status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Status updated successfully"}

# --- ADMIN STATS ENDPOINT ---
@api_router.get("/admin/stats", dependencies=[Depends(get_current_admin)])
async def get_admin_stats():
    total_users = await db.users.count_documents({})
    total_bookings = await db.reservations.count_documents({})
    total_orders = await db.orders.count_documents({})
    
    # Calculate revenue
    pipeline = [{"$group": {"_id": None, "total": {"$sum": "$total_amount"}}}]
    orders_cursor = db.orders.aggregate(pipeline)
    orders_res = await orders_cursor.to_list(1)
    total_revenue = orders_res[0]["total"] if orders_res else 0.0
    
    return {
        "total_users": total_users,
        "total_bookings": total_bookings,
        "total_orders": total_orders,
        "total_revenue": round(total_revenue, 2)
    }

# Seed Admin & Menu Items on Startup
async def seed_data():
    # 1. Create Indexes
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    
    # 2. Seed Admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing_admin = await db.users.find_one({"email": admin_email})
    
    if existing_admin is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "name": "Admin Manager",
            "email": admin_email,
            "password_hash": hashed,
            "role": "admin",
            "created_at": datetime.now(timezone.utc)
        })
        logger.info("Admin seeded successfully.")
    elif not verify_password(admin_password, existing_admin["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
        logger.info("Admin password updated successfully.")

    # 3. Create test_credentials.md file
    os.makedirs("/app/memory", exist_ok=True)
    credentials_content = f"""# Test Credentials

- **Admin Account**:
  - Email: {admin_email}
  - Password: {admin_password}
  - Role: admin

- **Test User Account**:
  - Email: user@example.com
  - Password: userpassword123
  - Role: user

- **Auth Endpoints**:
  - POST `/api/auth/register`
  - POST `/api/auth/login`
  - POST `/api/auth/logout`
  - GET `/api/auth/me`
"""
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write(credentials_content)
    logger.info("Credentials written to /app/memory/test_credentials.md")

    # 4. Seed Menu Items
    menu_count = await db.menu_items.count_documents({})
    if menu_count == 0:
        initial_menu = [
            {
                "name": "Supreme Hibachi Steak & Shrimp Combo",
                "description": "Premium strip loin steak and juicy shrimp grilled to perfection on our iron teppanyaki with garlic butter, served with hibachi noodles and mixed vegetables.",
                "price": 22.95,
                "category": "hibachi",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/17785784/pexels-photo-17785784.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Garlic Teriyaki Hibachi Chicken",
                "description": "Tender chicken breast glazed with rich house-made teriyaki sauce, grilled over a blazing hibachi. Served with fried rice.",
                "price": 17.95,
                "category": "hibachi",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/17785784/pexels-photo-17785784.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Supreme Golden Dragon Roll",
                "description": "Spicy tuna and cucumber inside, topped with fresh avocado, sliced eel, spicy mayo, eel sauce, and flying fish roe.",
                "price": 15.95,
                "category": "sushi",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/9210/food-japanese-food-photography-sushi.jpg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Tokyo Nigiri & Sashimi Platter",
                "description": "Chef's selection of 6 premium nigiri sushi and 8 pieces of sashimi, featuring tuna, salmon, yellowtail, and snapper.",
                "price": 28.95,
                "category": "sushi",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/9210/food-japanese-food-photography-sushi.jpg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Classic Spicy Tuna Roll",
                "description": "Chopped spicy yellowfin tuna with tempura flakes and spicy sesame oil, wrapped in premium nori.",
                "price": 8.95,
                "category": "sushi",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/9210/food-japanese-food-photography-sushi.jpg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "General Tso's Supreme Chicken",
                "description": "Chunks of crisp chicken glazed in a savory, slightly sweet and spicy sauce, wok-tossed with steamed broccoli.",
                "price": 16.95,
                "category": "chinese",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Ginger Beef and Broccoli Wok",
                "description": "Sliced tender beef stir-fried with fresh broccoli florets in a ginger garlic brown oyster sauce.",
                "price": 17.95,
                "category": "chinese",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Crispy Crab Rangoon (6pcs)",
                "description": "Wonton wrappers stuffed with fresh crab meat, cream cheese, and scallions, fried to a perfect golden crisp.",
                "price": 7.95,
                "category": "appetizers",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Harvest Vegetable Spring Rolls (4pcs)",
                "description": "Crispy pastries filled with shredded cabbage, carrots, wood ear mushrooms, and glass noodles. Vegan and delicious.",
                "price": 5.95,
                "category": "appetizers",
                "is_vegetarian": True,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Zen Vegetarian Delight Stir-Fry",
                "description": "A vibrant assortment of snow peas, lotus root, baby corn, mushrooms, broccoli, and organic tofu in white wine garlic sauce.",
                "price": 13.95,
                "category": "vegetarian",
                "is_vegetarian": True,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Matcha Green Tea Crepe Cake",
                "description": "Twenty layers of paper-thin crepes separated by hand-whipped green tea infused cream, dusted with organic ceremonial matcha powder.",
                "price": 7.50,
                "category": "dessert",
                "is_vegetarian": True,
                "image_url": "https://images.pexels.com/photos/35546720/pexels-photo-35546720.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Unlimited Grand Buffet Pass - Lunch",
                "description": "Unlimited portions of sushi, hibachi meats, seafood, desserts, soups, and traditional Japanese & Chinese favorites. Valid 11:00 AM - 3:30 PM.",
                "price": 19.99,
                "category": "buffet",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            },
            {
                "name": "Unlimited Grand Buffet Pass - Dinner",
                "description": "Unlimited portions of luxury seafood (snow crab, oysters), grilled steak, lamb, prime sushi, full hibachi bar, and desserts. Valid 3:30 PM - 10:00 PM.",
                "price": 26.99,
                "category": "buffet",
                "is_vegetarian": False,
                "image_url": "https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            }
        ]
        await db.menu_items.insert_many(initial_menu)
        logger.info("Menu items seeded successfully.")

# Startup Event
@app.on_event("startup")
async def on_startup():
    await seed_data()

# Shutdown Event
@app.on_event("shutdown")
async def on_shutdown():
    client.close()

# Include router in main app
app.include_router(api_router)

# CORS configuration
CORS_ORIGIN_LIST = os.environ.get('CORS_ORIGINS', '*').split(',')
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGIN_LIST if CORS_ORIGIN_LIST != ['*'] else ["http://localhost:3000", "https://sushi-buffet-hub.preview.emergentagent.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
