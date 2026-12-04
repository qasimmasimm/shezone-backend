const rateLimit=require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, 
  limit: 5, 
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many attempts. Please try again after 1 minute.",
  },

});
 
module.exports=authLimiter;