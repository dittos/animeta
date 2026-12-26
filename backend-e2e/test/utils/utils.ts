import { TestFactoryUtils } from './factory';
import { Period, TestUser } from './contract';
import { gql, TestClient } from './testClient';

export async function getCurrentPeriod(client = new TestClient()): Promise<Period> {
  const { data } = await client.query<{ currentTablePeriod: { period: string } }>(gql`
    query CurrentTablePeriod {
      currentTablePeriod {
        period
      }
    }
  `);
  return Period.parseOrThrow(data.currentTablePeriod.period);
}

export class TestUtils {
  public readonly factory = new TestFactoryUtils();

  getHttpClient() {
    return new TestClient();
  }

  getHttpClientWithSessionKey(sessionKey: string) {
    return new TestClient({
      'x-animeta-session-key': sessionKey,
    });
  }

  getHttpClientWithHeaders(headers: Record<string, string>) {
    return new TestClient(headers);
  }

  getHttpClientForUser(user: TestUser) {
    return this.getHttpClientWithSessionKey(user.sessionKey);
  }

  async close(): Promise<void> {}
}
