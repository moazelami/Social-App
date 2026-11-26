import {AbstractRepository} from "../../../lib/db/abstract.repository.js";
import {type IPost, Post} from "../model/post.model.js";

class PostRepository extends AbstractRepository<IPost>{
    constructor() {
        super(Post);
    }
}

export default new PostRepository();