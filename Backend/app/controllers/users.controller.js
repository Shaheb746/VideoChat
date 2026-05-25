import { User } from "../models/user.model.js";
// import { Meeting } from "../models/meeting.model.js";
import httpStatus from 'http-status';
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

// This Is Register Route
const register =  async (req, res) => {
    const {
        name, 
        username, 
        // email, 
        password 
    } = req.body

    try {
        let existingUser = await User.findOne({ username });
        // console.log("existingUser:", existingUser);
        if(existingUser){
            return res.status(httpStatus.FOUND).json({message:"User already exist"})
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        // console.log("hashedPassword:", hashedPassword);
        
        const newUser = new User({
            name: name,
            username: username,
            // email:email,
            password: hashedPassword,
        });
        // console.log("newUser:", newUser);
        
        await newUser.save()
        res.status(httpStatus.CREATED).json({message:"User Registered Successfully!"})
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({message:"Something Went Wrong!!!", error: error.message})
    }

}

// This Is Login Route
const login = async (req, res) =>{
    const { username, password } = req.body;
    
    
    if (!username || !password) {
        return res.status(httpStatus.BAD_REQUEST).json({message: "Please Provide UserName or Password"})
    }
    try {
        const existUser = await User.findOne({username})
        
        if(!existUser){
            return res.status(httpStatus.NOT_FOUND).json({message: "User Not Found!"})
        }
        // console.log("existUser:", existUser);

        let isMatch = await bcrypt.compare(password, existUser.password)

        if(!isMatch){
            return res.status(httpStatus.UNAUTHORIZED).json({message: "Invalid Password!"})
        }

        let token = jwt.sign(  { userId: existUser._id },  process.env.JWT_SECRET,  { expiresIn: process.env.JWT_EXPIRES_IN });
        existUser.token = token;
        await existUser.save()

        return res.status(httpStatus.OK).json({
            message: "User Login Successfully",
            token,
            user: existUser.username,
            });

    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({message: "Something Went Wrong!!", error: error.message})
    }
}

//TODO
// let getUserHistory = async (req, res) => {
    
// }
//TODO
// let addToHistory = async (req, res) => {
    
// }


export { login, register }