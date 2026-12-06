import type { Db } from 'mongodb';

// Every expense must now have a category. Nothing is converted: the expenses entered before categories existed are
// classified by hand beforehand, since no default could guess the right one. Stops the deployment if any is left, e.g.
// after restoring an older dump
export const up = async (db: Db) => {
    const count = await db.collection('transactions').countDocuments({ 'kind.type': 'expense', 'kind.category': null });
    if (count > 0) {
        throw new Error(`${count} expenses have no category: classify them before running this migration`);
    }
};
