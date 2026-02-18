const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
    DynamoDBDocumentClient,
    PutCommand,
    GetCommand,
    QueryCommand,
    ScanCommand,
    UpdateCommand,
    DeleteCommand
} = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const ddbDocClient = DynamoDBDocumentClient.from(client);

const dynamoService = {
    putItem: async (tableName, item) => {
        const params = {
            TableName: tableName,
            Item: item,
        };
        return await ddbDocClient.send(new PutCommand(params));
    },

    getItem: async (tableName, key) => {
        const params = {
            TableName: tableName,
            Key: key,
        };
        const { Item } = await ddbDocClient.send(new GetCommand(params));
        return Item;
    },

    queryItems: async (tableName, keyConditionExpression, expressionAttributeValues) => {
        const params = {
            TableName: tableName,
            KeyConditionExpression: keyConditionExpression,
            ExpressionAttributeValues: expressionAttributeValues,
        };
        const { Items } = await ddbDocClient.send(new QueryCommand(params));
        return Items;
    },

    scanItems: async (tableName, filterExpression, expressionAttributeValues) => {
        const params = {
            TableName: tableName,
            FilterExpression: filterExpression,
            ExpressionAttributeValues: expressionAttributeValues,
        };
        const { Items } = await ddbDocClient.send(new ScanCommand(params));
        return Items;
    },

    updateItem: async (tableName, key, updateExpression, expressionAttributeValues, expressionAttributeNames) => {
        const params = {
            TableName: tableName,
            Key: key,
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ExpressionAttributeNames: expressionAttributeNames,
            ReturnValues: "ALL_NEW",
        };
        return await ddbDocClient.send(new UpdateCommand(params));
    },

    deleteItem: async (tableName, key) => {
        const params = {
            TableName: tableName,
            Key: key,
        };
        return await ddbDocClient.send(new DeleteCommand(params));
    },
};

module.exports = dynamoService;
