import {Model, type QueryFilter, type QueryOptions, Types, type UpdateQuery} from "mongoose";

export abstract class AbstractRepository<T> {
    protected constructor(private readonly model: Model<T>) {
    }

    async create(data:Partial<T>){
        return await this.model.create(data);
    }

    async update(filter:QueryFilter<T> ,newData: UpdateQuery<T> , options:QueryOptions<T> = {}){
        return await this.model.findOneAndUpdate(filter ,newData,options);
    }

    async delete(filter:QueryFilter<T>){
        return await this.model.deleteOne(filter);
    }

    async getOne(filter:QueryFilter<T>){
        return await this.model.findOne(filter);
    }
}