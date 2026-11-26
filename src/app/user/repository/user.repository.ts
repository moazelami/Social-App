import type {IUser} from "../interface/user.interface.js";
import {User} from "../model/user.model.js";
import {AbstractRepository} from "../../../lib/db/abstract.repository.js";
import type {QueryFilter} from "mongoose";


export class UserRepository extends AbstractRepository<IUser>{

    constructor() {
        super(User);
    }

    async findByEmail(email:string){
        return await User.findOne({email:email});
    }

    async findUserById (filter:QueryFilter<IUser>){
        return await User.findOne(filter)
    }

    async updatePassword(filter: QueryFilter<IUser>,hashedPassword:string){
        return await User.updateOne(filter ,{password:hashedPassword});
    }

    async addFollow(userId: string, targetUserId: string) {
        await User.updateOne(
            { _id: userId },
            { $addToSet: { following: targetUserId } }
        );

        await User.updateOne(
            { _id: targetUserId },
            { $addToSet: { followers: userId } }
        );
    }

    async removeFollow(userId: string, targetUserId: string) {
        await User.updateOne(
            { _id: userId },
            { $pull: { following: targetUserId } }
        );

        await User.updateOne(
            { _id: targetUserId },
            { $pull: { followers: userId } }
        );
    }

    async searchUsers(query: string, limit = 10) {
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        return User.find({
            userName: {
                $regex: escapedQuery,
                $options: "i",
            },
            isDeleted: false,
        })
            .select("userName bio profilePicture")
            .limit(limit);
    }

    async findSuggestedUsers(excludedIds: string[], limit = 10) {
        return User.find({
            _id: { $nin: excludedIds },
            isDeleted: false,
        })
            .select("userName bio profilePicture")
            .limit(limit);
    }
}

export default new UserRepository();