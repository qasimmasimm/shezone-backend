const {mongoose}=require('mongoose')

const announcementBarSchema=new mongoose.Schema({
    text:{
        type:String,
        required:true,
        trim:true
    },
    link:{
        enum:["/","ready-to-wear","new-arrivals","sale"],
        default:"/",
        type:String,
        required:true,
        trim:true
    }
})

module.exports=mongoose.model("AnnouncementBar",announcementBarSchema);