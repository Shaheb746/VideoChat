import mongoose from 'mongoose';
import 'dotenv/config';

const MONGO_URI = process.env.MONGO_URI;

async function initdb() {
	try {
		// mongoose.set('strictQuery', false);
		let conectionDB = await mongoose.connect(MONGO_URI);
		console.log('connected Host:', conectionDB.connection.host);
		return mongoose;
	} catch (err) {
		console.error('MongoDB connection error:', err);
		throw err;
	}
}

export default initdb;
