import { HydratedDocument, Model, QueryFilter, QueryOptions, UpdateQuery ,PopulateOptions, ProjectionType, Types } from "mongoose"
// repository design pattern :الى بتكلم الداتا بيزmethods وسيط بين الداتا بيز والكود عندى & بحط فيها m=
// بيخلينى افصل بين الداتابيز بتاعتى و لوجيك الكود pattern دا 
//لو هغير لغه الداتا بيز هغير فى لوجيك الكود دا بس 

export abstract class baseRepository<TDocument> {//instance منه لاكن مقدرش اخدinherit   

    constructor(protected readonly model: Model<TDocument>) { }

    async create(data: Partial<TDocument>): Promise<HydratedDocument<TDocument>> {

        return this.model.create(data)
    }

    async findById(id:Types.ObjectId) : Promise<HydratedDocument<TDocument> | null> {
        
        return this.model.findById(id)// return {} | null
    }

    async findOne({filter,projection}:{filter:QueryFilter<TDocument>,projection?:ProjectionType<TDocument>}): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOne(filter, projection)
    }

    async find({
        filter,
        projection,
        options,
    }:{
        filter: QueryFilter<TDocument>,
        projection?: ProjectionType<TDocument>,
        options?: QueryOptions<TDocument>
    }): Promise<HydratedDocument<TDocument>[] | []> {
        return this.model.find(filter, projection)
                        .sort(options?.sort)
                        .skip(options?.skip!)
                        .limit(options?.limit!)
                        .populate(options?.populate as PopulateOptions)
    }
    async findByIdAndUpdate(
        {
            id,
            update,
            options
        }:{
            id: Types.ObjectId,
            update: UpdateQuery<TDocument>,
            options?: QueryOptions<TDocument> | null
        }
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findByIdAndUpdate(id, update,{ new: true,...options })
    }

    async findOneAndUpdate(
    {
        filter,
        update,
        options
    }:{
        filter: QueryFilter<TDocument>,
        update: UpdateQuery<TDocument>,
        options?: QueryOptions<TDocument> | null
    }
): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findByIdAndUpdate(filter, update,{ new: true,...options })
}

    async findOneAndDelete(
        {
            filter,
            options
        }:{
            filter: QueryFilter<TDocument>,
            options?: QueryOptions<TDocument> | null
        }
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOneAndDelete(filter, options)
    }
} 