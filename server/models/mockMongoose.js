const fs = require('fs');
const path = require('path');

// Ensure data folder exists
const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to generate a unique BSON-like ObjectId
function generateObjectId() {
  return require('crypto').randomBytes(12).toString('hex');
}

// Helper to read and write database collections
function readCollection(modelName) {
  const filePath = path.join(DATA_DIR, `${modelName}.json`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf8');
    return [];
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content || '[]');
  } catch (err) {
    console.error(`Error reading collection ${modelName}:`, err);
    return [];
  }
}

function writeCollection(modelName, data) {
  const filePath = path.join(DATA_DIR, `${modelName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Populates foreign key IDs into full documents
async function populatePath(data, fieldName) {
  if (!data) return data;
  
  // Normalized target files based on standard foreign key names
  let targetModel = '';
  if (fieldName.toLowerCase().includes('owner') || fieldName.toLowerCase().includes('tenant') || fieldName.toLowerCase().includes('user')) {
    targetModel = 'Users';
  } else if (fieldName.toLowerCase().includes('property')) {
    targetModel = 'Properties';
  } else if (fieldName.toLowerCase().includes('booking')) {
    targetModel = 'Bookings';
  }
  
  if (!targetModel) return data;
  const targetCollection = readCollection(targetModel);

  const populateDoc = (doc) => {
    if (!doc || typeof doc !== 'object') return doc;
    const refId = doc[fieldName];
    if (!refId) return doc;

    // Search target collection by UserID, PropertyID, or BookingID
    const match = targetCollection.find(t => 
      (t.UserID && t.UserID === refId) || 
      (t.PropertyID && t.PropertyID === refId) ||
      (t.BookingID && t.BookingID === refId) ||
      (t._id && t._id === refId)
    );
    
    if (match) {
      // Return a new document with the reference populated, keeping prototype intact
      const populated = Object.create(Object.getPrototypeOf(doc));
      Object.assign(populated, doc);
      populated[fieldName] = { ...match };
      // Delete sensitive fields like password if populating users
      if (populated[fieldName].Password) {
        delete populated[fieldName].Password;
      }
      return populated;
    }
    return doc;
  };

  if (Array.isArray(data)) {
    return data.map(populateDoc);
  } else {
    return populateDoc(data);
  }
}

// Mock Mongoose Query that supports async-await and .populate() chaining
class MockQuery {
  constructor(promise) {
    this.promise = promise;
  }

  then(onResolve, onReject) {
    return this.promise.then(onResolve, onReject);
  }

  catch(onReject) {
    return this.promise.catch(onReject);
  }

  populate(fieldName) {
    const newPromise = this.promise.then(data => populatePath(data, fieldName));
    return new MockQuery(newPromise);
  }
  
  async exec() {
    return await this.promise;
  }
}

// Mock Mongoose Document
class MockDocument {
  constructor(modelName, data) {
    this.__modelName = modelName;
    Object.assign(this, data);
  }

  async save() {
    const collection = readCollection(this.__modelName);
    
    // Check if we need to assign a primary key based on model name
    let pkName = '_id';
    const lower = this.__modelName.toLowerCase();
    if (lower.includes('user')) pkName = 'UserID';
    else if (lower.includes('propert')) pkName = 'PropertyID';
    else if (lower.includes('booking')) pkName = 'BookingID';

    const currentId = this[pkName];
    
    if (!currentId) {
      this[pkName] = generateObjectId();
      this.CreatedAt = new Date().toISOString();
      this.createdAt = this.CreatedAt;
      
      const docToSave = { ...this };
      delete docToSave.__modelName;
      
      collection.push(docToSave);
      writeCollection(this.__modelName, collection);
    } else {
      const index = collection.findIndex(item => item[pkName] === currentId);
      const docToSave = { ...this };
      delete docToSave.__modelName;
      
      if (index !== -1) {
        collection[index] = docToSave;
      } else {
        collection.push(docToSave);
      }
      writeCollection(this.__modelName, collection);
    }
    return this;
  }
}

// Match filter helper supporting complex filters ($regex, $gte, $lte, $in)
function matchFilter(item, filter) {
  if (!filter || Object.keys(filter).length === 0) return true;
  
  for (const key in filter) {
    const filterVal = filter[key];
    const itemVal = item[key];
    
    if (filterVal && typeof filterVal === 'object' && !Array.isArray(filterVal)) {
      // Comparison / operator filters
      for (const op in filterVal) {
        const val = filterVal[op];
        if (op === '$regex') {
          const pattern = typeof val === 'string' ? val : (val.source || '');
          const flags = filterVal.$options || 'i';
          const regex = new RegExp(pattern, flags);
          if (!regex.test(String(itemVal || ''))) return false;
        } else if (op === '$options') {
          continue; // Handled by $regex
        } else if (op === '$gte') {
          if (Number(itemVal) < Number(val)) return false;
        } else if (op === '$lte') {
          if (Number(itemVal) > Number(val)) return false;
        } else if (op === '$in') {
          if (!Array.isArray(val) || !val.includes(itemVal)) return false;
        }
      }
    } else {
      // Direct exact match
      if (String(itemVal).toLowerCase() !== String(filterVal).toLowerCase()) return false;
    }
  }
  return true;
}

// Mock Model Class
function createMockModel(modelName) {
  let pkName = '_id';
  const lower = modelName.toLowerCase();
  if (lower.includes('user')) pkName = 'UserID';
  else if (lower.includes('propert')) pkName = 'PropertyID';
  else if (lower.includes('booking')) pkName = 'BookingID';

  class Model extends MockDocument {
    constructor(data) {
      super(modelName, data);
    }

    static find(filter = {}) {
      const promise = Promise.resolve().then(() => {
        const collection = readCollection(modelName);
        return collection.filter(item => matchFilter(item, filter)).map(item => new Model(item));
      });
      return new MockQuery(promise);
    }

    static findOne(filter = {}) {
      const promise = Promise.resolve().then(() => {
        const collection = readCollection(modelName);
        const match = collection.find(item => matchFilter(item, filter));
        return match ? new Model(match) : null;
      });
      return new MockQuery(promise);
    }

    static findById(id) {
      const promise = Promise.resolve().then(() => {
        const collection = readCollection(modelName);
        const searchId = (id && typeof id === 'object') ? (id[pkName] || id._id || id) : id;
        const match = collection.find(item => item[pkName] === searchId);
        return match ? new Model(match) : null;
      });
      return new MockQuery(promise);
    }

    static async create(data) {
      const doc = new Model(data);
      await doc.save();
      return doc;
    }

    static async findByIdAndUpdate(id, update, options = { new: true }) {
      const collection = readCollection(modelName);
      const searchId = (id && typeof id === 'object') ? (id[pkName] || id._id || id) : id;
      const index = collection.findIndex(item => item[pkName] === searchId);
      if (index === -1) return null;
      
      // Perform simple update merge (un-nesting update operations if any like $set)
      let updateFields = update;
      if (update.$set) {
        updateFields = { ...updateFields, ...update.$set };
        delete updateFields.$set;
      }
      
      const updatedItem = { ...collection[index], ...updateFields };
      collection[index] = updatedItem;
      writeCollection(modelName, collection);
      return new Model(updatedItem);
    }

    static async findByIdAndDelete(id) {
      const collection = readCollection(modelName);
      const searchId = (id && typeof id === 'object') ? (id[pkName] || id._id || id) : id;
      const index = collection.findIndex(item => item[pkName] === searchId);
      if (index === -1) return null;
      
      const deletedItem = collection[index];
      collection.splice(index, 1);
      writeCollection(modelName, collection);
      return new Model(deletedItem);
    }
  }

  return Model;
}

// Mock Mongoose export
const mockMongoose = {
  Schema: class {
    constructor(definition) {
      this.definition = definition;
    }
  },
  
  model(name, schema) {
    // Normalise model collection name
    let normalizedName = name.endsWith('s') ? name : `${name}s`;
    if (normalizedName === 'Propertys') {
      normalizedName = 'Properties';
    }
    return createMockModel(normalizedName);
  },

  connect: async function (uri) {
    console.log(`[MockMongoose] Connected to mock database at: ${uri}`);
    return {
      connection: {
        db: { databaseName: 'HouseRent' }
      }
    };
  },

  connection: {
    on: (event, callback) => {
      if (event === 'connected' || event === 'open') {
        callback();
      }
    },
    once: (event, callback) => {
      if (event === 'connected' || event === 'open') {
        callback();
      }
    }
  }
};

module.exports = mockMongoose;
