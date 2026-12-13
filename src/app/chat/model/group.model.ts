
import {model, Schema} from "mongoose";

const schema = new Schema({
        name: {type: String, required: true},
        roomId: {type: String, required: true},
        users:[{type: Schema.Types.ObjectId, ref: "User"}],
        admins: [{type: Schema.Types.ObjectId, ref: "User"}],
    },
    {timestamps: true});

export const Group = model('Group', schema);