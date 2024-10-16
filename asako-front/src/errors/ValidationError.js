export default class ValidationError extends Error {
    constructor(fields = null) {
        super('Donnée incohérente'); 
        this.name = 'ValidationError'; 
        this.code = 'VALIDATION_ERROR'; 
        this.fields = fields;
    }

}
