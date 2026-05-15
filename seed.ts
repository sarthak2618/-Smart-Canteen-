import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, Timestamp } from "firebase/firestore";
import firebaseConfig from "./firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const stalls = [
  { name: "Continental Hub", cuisine: "Continental", isOpen: true, description: "Best pasta and salads in town.", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500" },
  { name: "The Grill Station", cuisine: "Grilled", isOpen: true, description: "Juicy burgers and grilled steaks.", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500" },
  { name: "Campus Caffeine", cuisine: "Beverages", isOpen: true, description: "Freshly brewed coffee and snacks.", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500" },
  { name: "Green Bowl", cuisine: "Vegan", isOpen: true, description: "Healthy vegan bowls and smoothies.", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500" }
];

const menuItems = [
  { name: "Mediterranean Bowl", price: 180, description: "Quinoa, feta, olives, and grilled lemon herb chicken.", category: "Mains", isVeg: false, isAvailable: true, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500" },
  { name: "Margherita Pizza", price: 220, description: "Fresh mozzarella, tomato sauce, and basil.", category: "Pizza", isVeg: true, isAvailable: true, image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500" },
  { name: "Classic Cheeseburger", price: 150, description: "Beef patty, cheddar cheese, and pickles.", category: "Burgers", isVeg: false, isAvailable: true, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500" },
  { name: "Iced Caramel Macchiato", price: 120, description: "Espresso with steamed milk and caramel.", category: "Beverages", isVeg: true, isAvailable: true, image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=500" }
];

async function seed() {
  console.log("Seeding data...");
  try {
    for (const stall of stalls) {
      const stallRef = await addDoc(collection(db, "stalls"), stall);
      console.log(`Added stall: ${stall.name} with ID: ${stallRef.id}`);
      
      // Add some menu items for each stall
      for (const item of menuItems) {
        await addDoc(collection(db, "menu_items"), { ...item, stallId: stallRef.id });
      }
    }

    // Add some traffic data
    await addDoc(collection(db, "traffic_data"), {
      timestamp: Timestamp.now(),
      count: 45,
      location: "General Canteen",
      occupancyLevel: "moderate"
    });

    console.log("Seeding complete!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

seed();
