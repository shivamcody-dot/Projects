import React, { useState, useEffect } from "react";
import axios from "axios";
import { MENU } from "@/constants/testIds";
import { useCart } from "@/hooks/useCart";
import { Check, ShoppingCart, Leaf } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "https://sushi-buffet-hub.preview.emergentagent.com";

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showOnlyVegetarian, setShowOnlyVegetarian] = useState(false);
  const { addToCart, cart } = useCart();

  const categories = [
    { id: "all", name: "All items" },
    { id: "buffet", name: "Buffet Passes" },
    { id: "hibachi", name: "Teppanyaki & Hibachi" },
    { id: "sushi", name: "Premium Sushi" },
    { id: "chinese", name: "Chinese Favorites" },
    { id: "appetizers", name: "Starters & Dim Sum" },
    { id: "dessert", name: "Sweets & Desserts" }
  ];

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { data } = await axios.get(`${BACKEND_URL}/api/menu`);
        setItems(data);
      } catch (e) {
        console.error("Failed to load menu items", e);
        toast.error("Failed to load restaurant menu. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const handleAddToCart = (item) => {
    addToCart(item);
    toast.success(`${item.name} added to takeaway cart.`);
  };

  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesVegetarian = !showOnlyVegetarian || item.is_vegetarian;
    return matchesCategory && matchesVegetarian;
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-center font-serif text-2xl tracking-widest animate-pulse uppercase">
          Loading Grand Buffet Menu...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FDFBF7] min-h-screen py-16 sm:py-24 px-6 sm:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Page title and description */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold">Our Buffet & Takeaway Menu</span>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#1A1A1A]">Freshly Prepared Favorites</h1>
          <p className="font-sans text-[#6B6A68] text-sm sm:text-base leading-relaxed">
            Order premium Hibachi entrees, traditional Chinese dishes, and handcrafted specialty sushi rolls 
            prepared fresh to order for easy takeaway pickup or secure dine-in.
          </p>
          <div className="h-[1px] w-24 bg-[#D9534F] mx-auto mt-4" />
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col gap-6 md:flex-row items-center justify-between border-y border-[#E3DCD2] py-8">
          {/* Categories Horizontal Scroller */}
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-center md:justify-start">
            {categories.map((cat) => (
              <button
                key={cat.id}
                data-testid={`menu-category-filter-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-5 py-3 font-sans text-xs uppercase tracking-widest font-semibold border transition-all ${
                  selectedCategory === cat.id
                    ? "bg-[#D9534F] text-white border-[#D9534F]"
                    : "bg-white text-[#1A1A1A] border-[#E3DCD2] hover:border-[#1A1A1A]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Vegetarian Toggle Switch */}
          <button
            data-testid={MENU.vegetarianToggle}
            onClick={() => setShowOnlyVegetarian(!showOnlyVegetarian)}
            className={`flex items-center gap-2.5 px-6 py-3 border font-sans text-xs uppercase tracking-widest font-bold transition-all ${
              showOnlyVegetarian
                ? "bg-[#2E473B] text-white border-[#2E473B]"
                : "bg-white text-[#2E473B] border-[#E3DCD2] hover:border-[#2E473B]"
            }`}
          >
            <Leaf className="h-4 w-4" />
            Vegetarian Only {showOnlyVegetarian && <Check className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white border border-[#E3DCD2] space-y-4">
            <h3 className="font-serif text-2xl text-[#1A1A1A]">No Menu Items Found</h3>
            <p className="font-sans text-sm text-[#6B6A68]">
              We couldn't find any items matching your selected criteria. Try changing filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => {
              const countInCart = cart.find((i) => i.id === item.id)?.quantity || 0;
              return (
                <div
                  key={item.id}
                  data-testid={`menu-item-card-${item.id}`}
                  className="bg-white border border-[#E3DCD2] flex flex-col justify-between group transition-all duration-300 hover:shadow-md"
                >
                  {/* Item Image with overflow container */}
                  <div className="relative h-60 w-full overflow-hidden bg-muted">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {item.is_vegetarian && (
                      <span className="absolute top-4 left-4 bg-[#2E473B] text-white px-3 py-1 text-[9px] font-sans font-bold uppercase tracking-wider flex items-center gap-1">
                        <Leaf className="h-2.5 w-2.5" /> Vegetarian
                      </span>
                    )}
                    <span className="absolute top-4 right-4 bg-white/95 text-[#1A1A1A] border border-[#E3DCD2] px-3.5 py-1 text-xs font-sans font-semibold tracking-wider">
                      {item.category.toUpperCase()}
                    </span>
                  </div>

                  {/* Item Details */}
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        <h3 className="font-serif text-xl sm:text-2xl text-[#1A1A1A] font-bold">
                          {item.name}
                        </h3>
                        <span
                          data-testid={MENU.itemPrice}
                          className="font-serif text-lg sm:text-xl font-bold text-[#D9534F] whitespace-nowrap"
                        >
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                      <p
                        data-testid={MENU.itemDescription}
                        className="font-sans text-xs sm:text-sm text-[#6B6A68] leading-relaxed line-clamp-3"
                      >
                        {item.description}
                      </p>
                    </div>

                    {/* Add to Takeaway Cart CTA */}
                    <button
                      data-testid={`menu-item-add-to-cart-${item.id}`}
                      onClick={() => handleAddToCart(item)}
                      className="w-full bg-[#1A1A1A] text-white font-sans text-xs uppercase tracking-widest font-bold py-4 hover:bg-[#D9534F] transition-all flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to Takeaway {countInCart > 0 && `(${countInCart})`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
