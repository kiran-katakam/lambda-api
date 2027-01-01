import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const client = new SSMClient({ region: "ap-south-1" });

const parameterName = "MONGODB_URI";

export async function getParameterValue() {
  const command = new GetParameterCommand({
    Name: parameterName,
  });
  try {
    
    const response = await client.send(command);
    return response.Parameter?.Value || null;
  } catch (error) {
    console.error(error);
    return null;
  }
}
