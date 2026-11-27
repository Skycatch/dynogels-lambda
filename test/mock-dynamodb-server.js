'use strict';

const sinon = require('sinon');

const mockDynamoDBServer = {
  enableForDocumentClient: (documentClient) => {
    // For stubbing the documentClient directly
    const tableDescriptions = {};
    const tableData = {};

    documentClient.send = sinon.stub().callsFake((command) => {
      const name = command.constructor.name;
      const input = command.input;

      if (name === 'CreateTableCommand') {
        const desc = {
          TableDescription: {
            TableName: input.TableName,
            TableStatus: 'ACTIVE',
            KeySchema: input.KeySchema,
            AttributeDefinitions: input.AttributeDefinitions,
            ProvisionedThroughput: input.ProvisionedThroughput,
            LocalSecondaryIndexes: input.LocalSecondaryIndexes,
            GlobalSecondaryIndexes: input.GlobalSecondaryIndexes,
            StreamSpecification: input.StreamSpecification,
          }
        };
        tableDescriptions[input.TableName] = desc.TableDescription;
        tableData[input.TableName] = [];
        return Promise.resolve(desc);
      }

      if (name === 'DescribeTableCommand') {
        const table = tableDescriptions[input.TableName];
        if (table) {
          return Promise.resolve({ Table: table });
        }
        return Promise.reject(new Error('ResourceNotFoundException'));
      }

      if (name === 'DeleteTableCommand') {
        const table = tableDescriptions[input.TableName];
        if (table) {
          delete tableDescriptions[input.TableName];
          delete tableData[input.TableName];
          return Promise.resolve({ TableDescription: table });
        }
        return Promise.reject(new Error('ResourceNotFoundException'));
      }

      if (name === 'UpdateTableCommand') {
        const table = tableDescriptions[input.TableName];
        if (table) {
          if (input.ProvisionedThroughput) {
            table.ProvisionedThroughput = input.ProvisionedThroughput;
          }
          if (input.GlobalSecondaryIndexUpdates) {
            input.GlobalSecondaryIndexUpdates.forEach(update => {
              if (update.Create) {
                if (!table.GlobalSecondaryIndexes) {
                  table.GlobalSecondaryIndexes = [];
                }
                table.GlobalSecondaryIndexes.push(update.Create);
              }
            });
          }
          return Promise.resolve({ TableDescription: table });
        }
        return Promise.reject(new Error('ResourceNotFoundException'));
      }

      if (name === 'PutCommand') {
        tableData[input.TableName] = tableData[input.TableName] || [];
        tableData[input.TableName].push(input.Item);
        return Promise.resolve({});
      }

      if (name === 'GetCommand') {
        const items = tableData[input.TableName] || [];
        const item = items.find(i => JSON.stringify(i) === JSON.stringify(input.Key));
        return Promise.resolve({ Item: item });
      }

      if (name === 'DeleteCommand') {
        if (tableData[input.TableName]) {
          tableData[input.TableName] = tableData[input.TableName].filter(
            i => JSON.stringify(i) !== JSON.stringify(input.Key)
          );
        }
        return Promise.resolve({});
      }

      if (name === 'UpdateCommand') {
        return Promise.resolve({ Attributes: input.Key });
      }

      if (name === 'ScanCommand') {
        return Promise.resolve({ Items: tableData[input.TableName] || [], Count: 0, ScannedCount: 0 });
      }

      if (name === 'QueryCommand') {
        return Promise.resolve({ Items: [], Count: 0, ScannedCount: 0 });
      }

      if (name === 'BatchGetCommand') {
        return Promise.resolve({ Responses: {}, UnprocessedKeys: {} });
      }

      return Promise.resolve({});
    });
  },

  enableForDocumentAdapter: (adapter) => {
    // For stubbing the dynogels document adapter
    const tableDescriptions = {};
    const tableData = {};

    const mockFn = (command) => {
      const name = command.constructor.name;
      const input = command.input;

      if (name === 'CreateTableCommand') {
        const desc = {
          TableDescription: {
            TableName: input.TableName,
            TableStatus: 'ACTIVE',
            KeySchema: input.KeySchema,
            AttributeDefinitions: input.AttributeDefinitions,
            ProvisionedThroughput: input.ProvisionedThroughput,
            LocalSecondaryIndexes: input.LocalSecondaryIndexes,
            GlobalSecondaryIndexes: input.GlobalSecondaryIndexes,
            StreamSpecification: input.StreamSpecification,
          }
        };
        tableDescriptions[input.TableName] = desc.TableDescription;
        tableData[input.TableName] = [];
        return Promise.resolve(desc);
      }

      if (name === 'DescribeTableCommand') {
        const table = tableDescriptions[input.TableName];
        if (table) {
          return Promise.resolve({ Table: table });
        }
        return Promise.reject(new Error('ResourceNotFoundException'));
      }

      if (name === 'DeleteTableCommand') {
        const table = tableDescriptions[input.TableName];
        if (table) {
          delete tableDescriptions[input.TableName];
          delete tableData[input.TableName];
          return Promise.resolve({ TableDescription: table });
        }
        return Promise.reject(new Error('ResourceNotFoundException'));
      }

      if (name === 'UpdateTableCommand') {
        const table = tableDescriptions[input.TableName];
        if (table) {
          if (input.ProvisionedThroughput) {
            table.ProvisionedThroughput = input.ProvisionedThroughput;
          }
          if (input.GlobalSecondaryIndexUpdates) {
            input.GlobalSecondaryIndexUpdates.forEach(update => {
              if (update.Create) {
                if (!table.GlobalSecondaryIndexes) {
                  table.GlobalSecondaryIndexes = [];
                }
                table.GlobalSecondaryIndexes.push(update.Create);
              }
            });
          }
          return Promise.resolve({ TableDescription: table });
        }
        return Promise.reject(new Error('ResourceNotFoundException'));
      }

      if (name === 'PutCommand') {
        tableData[input.TableName] = tableData[input.TableName] || [];
        tableData[input.TableName].push(input.Item);
        return Promise.resolve({});
      }

      if (name === 'GetCommand') {
        const items = tableData[input.TableName] || [];
        const item = items.find(i => JSON.stringify(i) === JSON.stringify(input.Key));
        return Promise.resolve({ Item: item });
      }

      if (name === 'DeleteCommand') {
        if (tableData[input.TableName]) {
          tableData[input.TableName] = tableData[input.TableName].filter(
            i => JSON.stringify(i) !== JSON.stringify(input.Key)
          );
        }
        return Promise.resolve({});
      }

      if (name === 'UpdateCommand') {
        return Promise.resolve({ Attributes: input.Key });
      }

      if (name === 'ScanCommand') {
        return Promise.resolve({ Items: tableData[input.TableName] || [], Count: 0, ScannedCount: 0 });
      }

      if (name === 'QueryCommand') {
        return Promise.resolve({ Items: [], Count: 0, ScannedCount: 0 });
      }

      if (name === 'BatchGetCommand') {
        return Promise.resolve({ Responses: {}, UnprocessedKeys: {} });
      }

      return Promise.resolve({});
    };

    // Stub the documentClient's send method
    adapter.client.send = sinon.stub().callsFake(mockFn);

    // Stub each document operation method on the adapter
    adapter.put = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'PutCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.get = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'GetCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.delete = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'DeleteCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.update = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'UpdateCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.query = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'QueryCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.scan = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'ScanCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.batchGet = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'BatchGetCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.batchWrite = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'BatchWriteCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    // Stub service methods
    adapter.service.createTable = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'CreateTableCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.service.describeTable = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'DescribeTableCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.service.updateTable = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'UpdateTableCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });

    adapter.service.deleteTable = sinon.stub().callsFake((params, callback) => {
      mockFn({ constructor: { name: 'DeleteTableCommand' }, input: params })
        .then(result => callback(null, result), err => callback(err));
    });
  }
};

module.exports = mockDynamoDBServer;
