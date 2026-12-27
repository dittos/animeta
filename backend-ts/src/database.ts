import { AsyncLocalStorage } from "async_hooks";
import { EntityManager, getManager } from "typeorm";
import { createDbForClient } from "src/db/client";
import { runWithDrizzle } from "src/db/tx";

const transactionalEntityManager = new AsyncLocalStorage<EntityManager>();

export const db = new Proxy<EntityManager>({} as any, {
  get(_, p: keyof EntityManager) {
    const manager = transactionalEntityManager.getStore() ?? getManager();
    if (p === "transaction") {
      return (fn: (em: EntityManager) => Promise<any>) =>
        manager.transaction(em => {
          // Expose the same native pg client to Drizzle so Drizzle queries issued
          // inside this transaction share the TypeORM transaction.
          const queryRunner = em.queryRunner as any;
          if (!queryRunner) {
            return transactionalEntityManager.run(em, fn, em);
          }
          return queryRunner.connect().then(() => {
            const drizzleTx = createDbForClient(queryRunner.databaseConnection);
            return runWithDrizzle(drizzleTx, () =>
              transactionalEntityManager.run(em, fn, em),
            );
          });
        });
    }
    const prop = Reflect.get(manager, p);
    if (typeof prop === "function") {
      return prop.bind(manager);
    } else {
      return prop;
    }
  },
});

export function runWithDb<T>(em: EntityManager, fn: () => Promise<T>) {
  return transactionalEntityManager.run(em, fn);
}
