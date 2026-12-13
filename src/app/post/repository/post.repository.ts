import {AbstractRepository} from "../../../lib/db/abstract.repository.js";
import {type IPost, Post} from "../model/post.model.js";
import {Types} from "mongoose";
import {injectable} from "tsyringe";

@injectable()
export class PostRepository extends AbstractRepository<IPost>{
    constructor() {
        super(Post);
    }

    async getAllByUser(userId: string){
        return Post.find({userId});
    }

    async  getById(postId: string){
        return this.getOne({_id: postId});
    }
}

export default new PostRepository();