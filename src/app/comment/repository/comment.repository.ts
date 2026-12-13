
import { Types } from "mongoose";
import { Comment, type IComment } from "../model/comment.model.js";
import {AbstractRepository} from "../../../lib/db/abstract.repository.js";
import {injectable} from "tsyringe";

@injectable()
export class CommentRepository extends AbstractRepository<IComment> {
    constructor() {
        super(Comment);
    }

    async getAllByPost(postId: string) {
        return Comment.find({ postId }).sort({ createdAt: -1 });
    }

    async getById(commentId: string) {
        return this.getOne({ _id: commentId });
    }
}

export default new CommentRepository();
