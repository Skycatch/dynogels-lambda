'use strict';

const { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, DeleteCommand, QueryCommand, ScanCommand, BatchGetCommand } = require('@aws-sdk/lib-dynamodb');
const { CreateTableCommand, DescribeTableCommand, UpdateTableCommand, DeleteTableCommand } = require('@aws-sdk/client-dynamodb');

const documentCommands = {
  get: GetCommand,
  put: PutCommand,
  update: UpdateCommand,
  delete: DeleteCommand,
  query: QueryCommand,
  scan: ScanCommand,
  batchGet: BatchGetCommand
};

const serviceCommands = {
  createTable: CreateTableCommand,
  describeTable: DescribeTableCommand,
  updateTable: UpdateTableCommand,
  deleteTable: DeleteTableCommand
};

const invoke = (client, Command, params, callback) => {
  const request = client.send(new Command(params));

  if (callback) {
    return request.then(data => callback(null, data), err => {
      if (err.$retryable) {
        err.retryable = true;
      }

      return callback(err);
    });
  }

  return request;
};

module.exports = (driver, suppliedDocumentClient) => {
  if (suppliedDocumentClient && suppliedDocumentClient.__dynogelsAdapter) {
    return suppliedDocumentClient;
  }

  const documentClient = suppliedDocumentClient || DynamoDBDocumentClient.from(driver);
  const adapter = {
    __dynogelsAdapter: true,
    client: documentClient,
    driver: driver,
    createSet: values => new Set(Array.isArray(values) ? values : [values])
  };

  Object.keys(documentCommands).forEach(method => {
    adapter[method] = (params, callback) => invoke(documentClient, documentCommands[method], params, callback);
  });

  adapter.service = { config: driver.config };
  Object.keys(serviceCommands).forEach(method => {
    adapter.service[method] = (params, callback) => {
      if (typeof driver[method] === 'function') {
        return driver[method](params, callback);
      }

      return invoke(driver, serviceCommands[method], params, callback);
    };
  });

  return adapter;
};
