const mongoose=require("mongoose");
require("dotenv").config();

const DB_URI=process.env.DB_URI;

async function ConnectDB(){
    try{
        await mongoose.connect(DB_URI);
        console.log("DB Connected successfully");

    }catch(err){
        console.error("DB connection failed:", err.message);
    }
}

module.exports=ConnectDB;