
const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
  name:String,
  email:
    {
      type:String,
      unique:[
        true,
      "User with this email address already exists"]
    }
  ,
  password:String
})

const UserModel = mongoose.model("Users",userSchema)

module.exports = UserModel