import { timingSafeEqual } from 'crypto';
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import * as cuid from 'cuid';
import { rdb } from 'src/db/tx';
import { eq } from 'drizzle-orm';
import {
  persons,
  recordHistory,
  records,
  titleMappings,
  twitterSettings,
  users,
  workCast,
  workCompany,
  workIndex,
  workPeriodIndex,
  workStaff,
  workTitleIndex,
  works,
} from 'src/db/schema';
import type { CategoryRow, HistoryRow, RecordRow, UserRow, WorkRow } from 'src/db/schema';
import { StatusType } from 'src/entities/status_type';
import { getPerson } from 'src/services/admin/person';
import { createCategory } from 'src/services/category';
import { addRecordHistory, createRecord, getRecordOrFail } from 'src/services/record';
import { setPassword, createSession } from 'src/services/auth';
import { addTitleMapping, getOrCreateWork, getWorkOrFail, saveWork } from 'src/services/work';
import { rebuildWorkIndex } from 'src/services/indexer';

function requireTestToken(request: FastifyRequest, reply: FastifyReply, done: (err?: Error) => void) {
  const expected = process.env.ANIMETA_TEST_TOKEN;
  if (!expected) {
    done(new Error('ANIMETA_TEST_TOKEN is not set'));
    return;
  }
  let actual = request.headers['x-animeta-test-token'];
  if (Array.isArray(actual)) actual = actual[0];
  if (
    !actual ||
    actual.length !== expected.length ||
    !timingSafeEqual(Buffer.from(actual), Buffer.from(expected))
  ) {
    reply.status(401).send({ message: 'Invalid test token' });
    return;
  }
  done();
}

function userDto(user: Pick<UserRow, 'id' | 'username' | 'date_joined'>) {
  return {
    id: user.id.toString(),
    username: user.username,
    sessionKey: createSession(user, false).sessionKey,
    date_joined: user.date_joined.toISOString(),
  };
}

function workDto(work: Pick<WorkRow, 'id' | 'title'>) {
  return {
    id: work.id.toString(),
    title: work.title,
  };
}

function categoryDto(category: Pick<CategoryRow, 'id' | 'name'>) {
  return {
    id: category.id.toString(),
    name: category.name,
  };
}

function recordDto(record: Pick<RecordRow, 'id' | 'title' | 'work_id' | 'status' | 'status_type'>) {
  return {
    id: record.id.toString(),
    title: record.title,
    work_id: record.work_id.toString(),
    status: record.status,
    status_type: record.status_type,
  };
}

function historyDto(history: Pick<HistoryRow, 'id' | 'status' | 'status_type' | 'updated_at'>) {
  return {
    id: history.id.toString(),
    status: history.status,
    status_type: history.status_type,
    updated_at: history.updated_at?.toISOString() ?? null,
  };
}

async function getUserOrFail(id: string): Promise<UserRow> {
  const [user] = await rdb.select().from(users)
    .where(eq(users.id, Number(id)))
    .limit(1)
  if (!user) throw new Error(`User ${id} not found`)
  return user
}

export function registerTestApi(server: FastifyInstance) {
  const token = process.env.ANIMETA_TEST_TOKEN;
  if (!token) throw new Error('ANIMETA_TEST_TOKEN is not set');

  server.register(async app => {
    app.addHook('preHandler', requireTestToken);

    app.post('/users', async request => {
      const params = request.body as {
        isStaff?: boolean;
        password?: string;
      };
      const user = {
        username: cuid(),
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        is_staff: params.isStaff ?? false,
        is_active: true,
        is_superuser: false,
        last_login: new Date(),
        date_joined: new Date(),
      };
      if (params.password) {
        await setPassword(user, params.password);
      }
      const [created] = await rdb.insert(users).values(user).returning();
      return userDto(created);
    });

    app.post('/users/:id/password', async request => {
      const user = await getUserOrFail((request.params as { id: string }).id);
      const { password } = request.body as { password: string };
      await setPassword(user, password);
      await rdb.update(users).set({ password: user.password }).where(eq(users.id, user.id));
      return { ok: true };
    });

    app.post('/users/:id/session', async request => {
      const user = await getUserOrFail((request.params as { id: string }).id);
      return { sessionKey: createSession(user, false).sessionKey };
    });

    app.post('/users/:id/twitter-setting', async request => {
      const user = await getUserOrFail((request.params as { id: string }).id);
      const params = request.body as { key: string; secret: string };
      await rdb.insert(twitterSettings).values({
        user_id: user.id,
        key: params.key,
        secret: params.secret,
      });
      return { ok: true };
    });

    app.get('/users/:id/twitter-setting', async request => {
      const user = await getUserOrFail((request.params as { id: string }).id);
      const [setting] = await rdb.select().from(twitterSettings)
        .where(eq(twitterSettings.user_id, user.id))
        .limit(1);
      return setting ?? null;
    });

    app.post('/works', async request => {
      const params = request.body as {
        periods?: string[];
        metadata?: globalThis.Record<string, unknown>;
      };
      const work = await getOrCreateWork(cuid());
      work.metadata = {
        version: 2,
        ...(params.periods ? { periods: params.periods } : {}),
        ...(params.metadata ?? {}),
      };
      if (params.periods?.length) {
        work.first_period = params.periods[0];
      }
      await saveWork(work);
      return workDto(work);
    });

    app.post('/works/:id/title-mappings', async request => {
      const work = await getWorkOrFail(Number((request.params as { id: string }).id));
      const { title } = request.body as { title: string };
      await addTitleMapping(work, title);
      return { ok: true };
    });

    app.post('/works/:id/staffs', async request => {
      const work = await getWorkOrFail(Number((request.params as { id: string }).id));
      const params = request.body as {
        personId?: string;
        personName?: string;
        task: string;
        position?: number;
      };
      let person;
      if (params.personId) {
        person = await getPerson(Number(params.personId));
        if (!person) throw new Error(`Person ${params.personId} not found`);
      } else {
        ;[person] = await rdb.insert(persons).values({
          name: params.personName ?? cuid(),
          metadata: null,
          ann_id: null,
        }).returning();
      }
      const [staff] = await rdb.insert(workStaff).values({
        work_id: work.id,
        person_id: person.id,
        task: params.task,
        position: params.position ?? 0,
        metadata: null,
      }).returning();
      return {
        id: staff.id.toString(),
        personId: person.id.toString(),
      };
    });

    app.post('/categories', async request => {
      const params = request.body as { userId: string; name?: string };
      const user = await getUserOrFail(params.userId);
      const category = await createCategory(user, { name: params.name ?? cuid() });
      return categoryDto(category);
    });

    app.post('/records', async request => {
      const params = request.body as {
        userId?: string;
        workId?: string;
        categoryId?: string | null;
        comment?: string;
        status?: string;
        statusType?: StatusType;
      };
      const user = params.userId ? await getUserOrFail(params.userId) : await createFixtureUser();
      const work = params.workId
        ? await getWorkOrFail(Number(params.workId))
        : await getOrCreateWork(cuid());
      const { record, history } = await createRecord(user, work, {
        title: work.title,
        status: params.status ?? '1',
        statusType: params.statusType ?? StatusType.FINISHED,
        comment: params.comment ?? '',
        categoryId: params.categoryId ? Number(params.categoryId) : null,
        rating: null,
      });
      return { record: recordDto(record), history: historyDto(history) };
    });

    app.post('/histories', async request => {
      const params = request.body as { recordId: string; comment?: string };
      const record = await getRecordOrFail(Number(params.recordId));
      const history = await addRecordHistory(record, {
        status: record.status ?? '',
        statusType: record.status_type as StatusType,
        comment: params.comment ?? '',
        containsSpoiler: false,
        rating: null,
      });
      return historyDto(history);
    });

    app.post('/work-index/rebuild', async () => {
      await rebuildWorkIndex();
      return { ok: true };
    });

    app.delete('/records', async () => {
      await rdb.delete(recordHistory);
      await rdb.delete(records);
      return { ok: true };
    });

    app.delete('/works', async () => {
      await rdb.delete(recordHistory);
      await rdb.delete(records);
      await rdb.delete(workCast);
      await rdb.delete(workStaff);
      await rdb.delete(workCompany);
      await rdb.delete(workPeriodIndex);
      await rdb.delete(workTitleIndex);
      await rdb.delete(titleMappings);
      await rdb.delete(workIndex);
      await rdb.delete(works);
      return { ok: true };
    });
  }, { prefix: '/__test' });
}

async function createFixtureUser(): Promise<UserRow> {
  const [user] = await rdb.insert(users).values({
    username: cuid(),
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    is_staff: false,
    is_active: true,
    is_superuser: false,
    last_login: new Date(),
    date_joined: new Date(),
  }).returning();
  return user;
}
