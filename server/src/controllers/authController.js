const User = require("../models/userModel")
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const { hashPassword, login: comparePassword } = require("../utils/hashingPasswords")

const userValidationSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required(),

  name: Joi.string()
    .trim()
    .required(),

  password: Joi.string()
    .min(6)
    .required(),

  department: Joi.string()
    .trim()
    .required(),

  year: Joi.number()
    .integer()
    .required(),

  hostel: Joi.string()
    .trim()
    .required(),

  phone: Joi.string()
    .trim()
    .allow(null, ''),

  avatar: Joi.string()
    .uri()
    .allow(null, '')
});


exports.registerUser = async(req,res)=>{
    const result = userValidationSchema.validate(req.body);
    if(result.error){
        return res.status(400).json({
            message:result.error.details[0].message
        })
    }
    const existingUser = await User.findOne({
        email: result.value.email
    });

    if (existingUser) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }
    const hashedPw = await hashPassword(result.value.password)
    const user = new User({
        name: result.value.name,
        email: result.value.email,
        passwordHash: hashedPw,
        department: result.value.department,
        year: result.value.year,
        hostel: result.value.hostel,
        phone: result.value.phone,
        avatar: result.value.avatar
    });

    await user.save();

    return res.status(201).json({
        message: "User registered successfully"
    }); 

}

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().min(6).required()
});

exports.loginUser = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const user = await User.findOne({ email: value.email });
    // Generic auth failure message to avoid account enumeration
    const authFail = () => res.status(401).json({ message: 'Invalid email or password' });

    if (!user) return authFail();

    const isMatch = await comparePassword(value.password, user.passwordHash);
    if (!isMatch) return authFail();

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('Missing JWT_SECRET in environment');
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const payload = {
      userId: user._id.toString(),
      role: user.role
    };

    const token = jwt.sign(payload, secret, { expiresIn: '7d' });

    // Cookie options: secure true only in production (requires HTTPS)
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      path:'/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };

    res.cookie('token', token, cookieOptions);
    return res.status(200).json({ message: 'Logged in successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

exports.logoutUser = async(req,res) =>{
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path:'/'
  });
  return res.status(200).json({ message: "Logged out successfully" });
}

const passwordSchema = Joi.object({
  currentPassword: Joi.string().min(6).required(),
  newPassword: Joi.string().min(6).required()
});

exports.updatePassword = async(req,res)=>{
  try {
    
    const userId = req.user && req.user.userId;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });
    const result = passwordSchema.validate(req.body);
    if(result.error){
        return res.status(400).json({
            message:result.error.details[0].message
        })
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if(result.value.currentPassword == result.value.newPassword) return res.status(401).json({ message: 'current password and new password cannot be same' });
    if(! await comparePassword(result.value.currentPassword,user.passwordHash)){
      return res.status(401).json({ message: 'Please Enter Correct Password' });
    }
    const newHashedPassword = await hashPassword(result.value.newPassword);
    user.passwordHash=newHashedPassword;
    await user.save();
    return res.status(200).json({ message: 'Password Updated Sucessfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}