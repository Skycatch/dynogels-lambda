'use strict';

const expect = require('chai').expect;
const sinon = require('sinon');
const { GetCommand } = require('@aws-sdk/lib-dynamodb');
const { CreateTableCommand } = require('@aws-sdk/client-dynamodb');
const createDynamoClient = require('../lib/dynamoClient');

describe('DynamoDB SDK v3 adapter', () => {
  it('sends document commands and returns callback responses', done => {
    const response = { Item: { id: 'item-1' } };
    const documentClient = { send: sinon.stub().resolves(response) };
    const driver = { config: {}, send: sinon.stub() };
    const client = createDynamoClient(driver, documentClient);
    const params = { TableName: 'items', Key: { id: 'item-1' } };

    client.get(params, (err, data) => {
      expect(err).to.not.exist;
      expect(data).to.equal(response);
      expect(documentClient.send.firstCall.args[0]).to.be.instanceof(GetCommand);
      expect(documentClient.send.firstCall.args[0].input).to.eql(params);
      done();
    });
  });

  it('sends DynamoDB service commands', done => {
    const response = { TableDescription: {} };
    const driver = { config: {}, send: sinon.stub().resolves(response) };
    const client = createDynamoClient(driver, { send: sinon.stub() });
    const params = { TableName: 'items' };

    client.service.createTable(params, (err, data) => {
      expect(err).to.not.exist;
      expect(data).to.equal(response);
      expect(driver.send.firstCall.args[0]).to.be.instanceof(CreateTableCommand);
      expect(driver.send.firstCall.args[0].input).to.eql(params);
      done();
    });
  });
});
