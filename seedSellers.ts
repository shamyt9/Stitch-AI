import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User } from "./src/models/User";

dotenv.config();

const sellers = [
    { businessName: "Trendy Threads", fullName: "Rajesh Kumar", email: "rajesh.kumar01@gmail.com", password: "Rajesh@123", businessAddress: "Lajpat Nagar, New Delhi, Delhi", phoneNumber: "+91 9876543210" },
    { businessName: "Style Hub", fullName: "Ankit Sharma", email: "ankit.sharma02@gmail.com", password: "Ankit@123", businessAddress: "Andheri West, Mumbai, Maharashtra", phoneNumber: "+91 9123456781" },
    { businessName: "Ethnic Wear House", fullName: "Pooja Verma", email: "pooja.verma03@gmail.com", password: "Pooja@123", businessAddress: "Gomti Nagar, Lucknow, Uttar Pradesh", phoneNumber: "+91 9988776655" },
    { businessName: "Fashion Street India", fullName: "Rohan Gupta", email: "rohan.gupta04@gmail.com", password: "Rohan@123", businessAddress: "Karol Bagh, New Delhi, Delhi", phoneNumber: "+91 9012345678" },
    { businessName: "Urban Outfitters India", fullName: "Sneha Kapoor", email: "sneha.kapoor05@gmail.com", password: "Sneha@123", businessAddress: "Sector 18, Noida, Uttar Pradesh", phoneNumber: "+91 9898989898" },
    { businessName: "Royal Kurtis", fullName: "Meena Sharma", email: "meena.sharma06@gmail.com", password: "Meena@123", businessAddress: "Bapu Bazaar, Jaipur, Rajasthan", phoneNumber: "+91 9345678123" },
    { businessName: "Classic Couture", fullName: "Arjun Mehta", email: "arjun.mehta07@gmail.com", password: "Arjun@123", businessAddress: "CG Road, Ahmedabad, Gujarat", phoneNumber: "+91 9234567812" },
    { businessName: "Desi Drapes", fullName: "Kavya Reddy", email: "kavya.reddy08@gmail.com", password: "Kavya@123", businessAddress: "Jubilee Hills, Hyderabad, Telangana", phoneNumber: "+91 9871234567" },
    { businessName: "Silk Saree Palace", fullName: "Lakshmi Iyer", email: "lakshmi.iyer09@gmail.com", password: "Lakshmi@123", businessAddress: "T Nagar, Chennai, Tamil Nadu", phoneNumber: "+91 9765432109" },
    { businessName: "Modern Looks", fullName: "Vikram Singh", email: "vikram.singh10@gmail.com", password: "Vikram@123", businessAddress: "Indiranagar, Bangalore, Karnataka", phoneNumber: "+91 9654321098" },
    { businessName: "Fashion Fiesta", fullName: "Neha Jain", email: "neha.jain11@gmail.com", password: "Neha@123", businessAddress: "MG Road, Pune, Maharashtra", phoneNumber: "+91 9543210987" },
    { businessName: "Street Style Co.", fullName: "Aman Yadav", email: "aman.yadav12@gmail.com", password: "Aman@123", businessAddress: "Hazratganj, Lucknow, Uttar Pradesh", phoneNumber: "+91 9432109876" },
    { businessName: "Trendy Closet", fullName: "Ritu Saxena", email: "ritu.saxena13@gmail.com", password: "Ritu@123", businessAddress: "Civil Lines, Prayagraj, Uttar Pradesh", phoneNumber: "+91 9321098765" },
    { businessName: "Designer Wear Studio", fullName: "Deepak Mishra", email: "deepak.mishra14@gmail.com", password: "Deepak@123", businessAddress: "Boring Road, Patna, Bihar", phoneNumber: "+91 9210987654" },
    { businessName: "Indian Attire Hub", fullName: "Shalini Gupta", email: "shalini.gupta15@gmail.com", password: "Shalini@123", businessAddress: "Rajouri Garden, New Delhi, Delhi", phoneNumber: "+91 9109876543" },
    { businessName: "Fashion Factory", fullName: "Mohit Bansal", email: "mohit.bansal16@gmail.com", password: "Mohit@123", businessAddress: "Sector 17, Chandigarh", phoneNumber: "+91 9098765432" },
    { businessName: "Ethnic Elegance", fullName: "Ananya Sen", email: "ananya.sen17@gmail.com", password: "Ananya@123", businessAddress: "Park Street, Kolkata, West Bengal", phoneNumber: "+91 9987654321" },
    { businessName: "Style Junction", fullName: "Saurabh Patel", email: "saurabh.patel18@gmail.com", password: "Saurabh@123", businessAddress: "Alkapuri, Vadodara, Gujarat", phoneNumber: "+91 9876501234" },
    { businessName: "Urban Desi Wear", fullName: "Nisha Choudhary", email: "nisha.choudhary19@gmail.com", password: "Nisha@123", businessAddress: "Malviya Nagar, Jaipur, Rajasthan", phoneNumber: "+91 9765401234" },
    { businessName: "Vogue India Boutique", fullName: "Rahul Tiwari", email: "rahul.tiwari20@gmail.com", password: "Rahul@123", businessAddress: "Connaught Place, New Delhi, Delhi", phoneNumber: "+91 9654301234" }
];

async function seed() {
    try {
        if (!process.env.MONGODB_URI) {
            console.error("MONGODB_URI is required");
            process.exit(1);
        }
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB for seeding sellers...");
        
        for (const s of sellers) {
           const exists = await User.findOne({ email: s.email });
           if (!exists) {
               const hashedPassword = await bcrypt.hash(s.password, 10);
               await new User({ 
                   ...s, 
                   password: hashedPassword, 
                   role: 'seller' 
               }).save();
               console.log(`Seeded Seller: ${s.email} (${s.businessName})`);
           } else {
               console.log(`Skipping existing user: ${s.email}`);
           }
        }
        
        console.log("Seller seeding complete!");
        process.exit(0);
    } catch (err) {
        console.error("Seller seeding failed:", err);
        process.exit(1);
    }
}

seed();
