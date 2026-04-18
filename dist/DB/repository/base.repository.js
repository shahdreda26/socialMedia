"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.baseRepository = void 0;
class baseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create(data) {
        return this.model.create(data);
    }
    async findOne({ filter, projection }) {
        return this.model.findOne(filter, projection);
    }
    async findById({ id, projection }) {
        return this.model.findById(id, projection);
    }
    async find({ filter, projection, options, }) {
        return this.model.find(filter, projection, options);
    }
    async findOneAndUpdate({ filter, update, options }) {
        return this.model.findOneAndUpdate(filter, update, options = { new: true });
    }
    async findOneAndDelete({ filter, options }) {
        return this.model.findOneAndDelete(filter, options);
    }
}
exports.baseRepository = baseRepository;
