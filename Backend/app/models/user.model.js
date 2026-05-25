import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {type:String, trim: true, required: true},
    username: { type: String, trim: true, required: true, unique: true, lowercase: true},
    password: { type: String, required: true },
    token: { type: String },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export { User }
