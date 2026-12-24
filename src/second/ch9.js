export const steps = D => [{ id: 'ask', *run() { yield* D.S.wait(1); } }];
