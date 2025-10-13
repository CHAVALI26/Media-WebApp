/* import { Schema, model } from 'mongoose';

const PostSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true }
}, { timestamps: true });

export default model('Post', PostSchema);
*/

const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    image: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
