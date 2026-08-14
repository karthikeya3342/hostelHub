const User = require("../models/userModel")
const Joi = require('joi');

const userValidationSchema = Joi.object({
  name: Joi.string()
    .trim()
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

exports.getMe = async (req, res) => {
  try {
    const userId = req.user && req.user.userId;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const user = await User.findById(userId).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.status(200).json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

exports.getId = async(req,res)=>{
    try {
    const userId = req.params.id;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const user = await User.findById(userId).select('-passwordHash -role');
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.status(200).json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

exports.updateMe = async(req,res)=>{
    try {
    const userId = req.user && req.user.userId;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });
    const result = userValidationSchema.validate(req.body);
    if(result.error){
        return res.status(400).json({
            message:result.error.details[0].message
        })
    }
    const user = await User.findByIdAndUpdate(userId, {...result.value});
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}