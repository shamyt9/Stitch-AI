import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User } from "./src/models/User";

dotenv.config();

const users = [
    { fullName: "Aarav Sharma", email: "aarav.sharma01@gmail.com", password: "Aarav@123" },
    { fullName: "Priya Verma", email: "priya.verma02@gmail.com", password: "Priya@123" },
    { fullName: "Rohan Mehta", email: "rohan.mehta03@gmail.com", password: "Rohan@123" },
    { fullName: "Sneha Kapoor", email: "sneha.kapoor04@gmail.com", password: "Sneha@123" },
    { fullName: "Kunal Singh", email: "kunal.singh05@gmail.com", password: "Kunal@123" },
    { fullName: "Neha Gupta", email: "neha.gupta06@gmail.com", password: "Neha@123" },
    { fullName: "Aditya Joshi", email: "aditya.joshi07@gmail.com", password: "Aditya@123" },
    { fullName: "Pooja Mishra", email: "pooja.mishra08@gmail.com", password: "Pooja@123" },
    { fullName: "Rahul Yadav", email: "rahul.yadav09@gmail.com", password: "Rahul@123" },
    { fullName: "Ananya Iyer", email: "ananya.iyer10@gmail.com", password: "Ananya@123" },
    { fullName: "Vikram Desai", email: "vikram.desai11@gmail.com", password: "Vikram@123" },
    { fullName: "Meera Nair", email: "meera.nair12@gmail.com", password: "Meera@123" },
    { fullName: "Saurabh Patel", email: "saurabh.patel13@gmail.com", password: "Saurabh@123" },
    { fullName: "Kavya Reddy", email: "kavya.reddy14@gmail.com", password: "Kavya@123" },
    { fullName: "Arjun Malhotra", email: "arjun.malhotra15@gmail.com", password: "Arjun@123" },
    { fullName: "Divya Choudhary", email: "divya.choudhary16@gmail.com", password: "Divya@123" },
    { fullName: "Mohit Bansal", email: "mohit.bansal17@gmail.com", password: "Mohit@123" },
    { fullName: "Nisha Saxena", email: "nisha.saxena18@gmail.com", password: "Nisha@123" },
    { fullName: "Deepak Tiwari", email: "deepak.tiwari19@gmail.com", password: "Deepak@123" },
    { fullName: "Riya Sen", email: "riya.sen20@gmail.com", password: "Riya@123" }
];

async function seed() {
    try {
        if (!process.env.MONGODB_URI) {
            console.error("MONGODB_URI is required");
            process.exit(1);
        }
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB for seeding...");
        
        for (const u of users) {
           const exists = await User.findOne({ email: u.email });
           if (!exists) {
               const hashedPassword = await bcrypt.hash(u.password, 10);
               await new User({ ...u, password: hashedPassword, role: 'user' }).save();
               console.log(`Seeded: ${u.email}`);
           } else {
               console.log(`Skipping existing user: ${u.email}`);
           }
        }
        
        console.log("Seeding complete!");
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}

seed();
