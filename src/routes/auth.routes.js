const express = require('express');
const authRouter = express.Router()
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const crypto = require("crypto")

authRouter.post("/register",async (req,res)=>{

  const {name,email,password} = req.body

  const isUserAlreadyExist = await userModel.findOne({email})

  if(isUserAlreadyExist){
    return res.status(409).json({
      message:"user with this email address already exists "
    })
    
  }
  const user = await userModel.create({
    email,
    password:crypto.createHash("sha256").update(password).digest("hex"),
    name
  })

  const token = jwt.sign({
    id:user._id,
    email:user.email
  },
process.env.jwt_secret,{
  expiresIn:"1h"
})

res.cookie("token", token )


res.status(201).json({
  message:"user registered successfully",
  user,
  token

   })
})

authRouter.post("/login", async (req, res) => {

  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password required"
    })
  }

  const user = await userModel.findOne({ email })

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    })
  }

  const hash = crypto.createHash("sha256")
    .update(password)
    .digest("hex")

    const isPasswordValid = hash === user.password
  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Invalid password"
    })
  }

  const token = jwt.sign({
    id: user._id,
  },
process.env.jwt_secret,{
  expiresIn:"1h"
})

res.cookie("token", token )

res.json({
  message: "Login successful",
user:{
  name:user.name,
  email:user.email
}
})
})


authRouter.get("/get-me",async (req,res)=>{

  const token = req.cookies.token

   const decoded = jwt.verify(token,process.env.jwt_secret)

   const user = await userModel.findById(decoded.id)

   res.json({
    name:user.name,
    email:user.email
   })
})


module.exports = authRouter