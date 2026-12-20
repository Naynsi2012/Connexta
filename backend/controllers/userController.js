import { User } from "../models/userModel.js"
import bcryptjs from 'bcryptjs'
import jwt from "jsonwebtoken"
import { log } from "node:console"


export const register = async (req,res)=>{

    try{
        const {fullName , username , password , conformPassword, gender } = req.body
        
        if(!fullName || !username || !password || !conformPassword || !gender){
            return res.status(400).json({
                message: "All fields are required"
            })
        }
        if(password !== conformPassword){
            return res.status(400).json({
                message: "password should match conform password"
            })
        }

        const user = await User.findOne({
            username
        })
        if(user){
            return res.status(400).json({
                message: "username already exist try diffrent"
            })
        }

        // if user is not created

        const hashedpassword = await bcryptjs.hash(password,10);

        // profilephoto
       const maleProfilePhoto = `https://api.dicebear.com/11.x/adventurer/svg?seed=${encodeURIComponent(username)}&flip=false`;
       const femaleProfilePhoto = `https://api.dicebear.com/11.x/lorelei/svg?seed=${encodeURIComponent(username)}`;

        const newuser = await User.create({
            fullName,
            username,
            password : hashedpassword,
            profilePhoto : gender === "male" ? maleProfilePhoto : femaleProfilePhoto,
            gender
        })

        return res.status(201).json({
            message: "User register sucessfully",
            user : {
                _id : newuser._id,
                fullname : newuser.fullName,
                profilePhoto : newuser.profilePhoto,
                gender : newuser.gender 
            }
        })


    }catch(error){
        console.log(`error : ${error.message}`)

        return res.status(500).json({
            message : "Internal server error"
        })
    }

}


export const login = async (req,res)=>{

    try{

        const { username , password } = req.body; 

        if(!username || !password){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const user = await User.findOne({
            username
        })

        if(!user){
            return res.status(400).json({
                message : "Incorrect username or password",
                success: false 
            })
        }

        const isPasswordMatch = await bcryptjs.compare(password, user.password);

        if(!isPasswordMatch){
            return res.status(400).json({
                message : "Incorrect username or password",
                success: false
            })
        }

        const tokenData={
            userId : user._id
        };

        const token = jwt.sign(tokenData, process.env.JWT_SECRET_KEY ,{expiresIn : '1d'})

        // store the token in cookie
        // token = xy 
        return res.status(200).cookie("token",token ,{maxAge :1*24*60*60*1000, httpOnly: true, sameSite: 'strict'}).json({
            _id:user._id,
            username: user.username,
            fullname: user.fullName,
            profilePhoto: user.profilePhoto
        })

    }
    catch(error){
        console.log(`error : ${error.message}`)

        return res.status(500).json({
            message: "INternal server error"
        })
    }
}


export const logout = (req,res) =>{

    try{

        return res.status(200).cookie("token", "", {
            maxAge:0,
            httpOnly: true,
            sameSite: "strict"
        }).json({
            message: "logged out scessfully",
            success: true
        })

    }
    catch(error){
        console.log(error);
    }
}


export const getOtherusers = async (req,res)=>{

    try{

        // ne means not equal to other than current user give all user
        const loggedInUserId = req.id
        const otherUsers = await User.find({
            _id : {$ne: loggedInUserId}
        }).select("-password")

        return res.status(200).json(otherUsers)

    }
    catch(error){
        console.log(`message : ${error.message}`)
    }

}