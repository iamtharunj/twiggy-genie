import pg from 'pg';

const LOCAL = ['localhost', '127.0.0.1'];

/** Throws unless this address can only mean a database on this computer. The message never holds the address: it has a password. */
export function assertLocalDb(address: string | undefined) {
  const refuse = (why: string) => { throw new Error(`Refused: ${why}. This command writes to the database, so DATABASE_URL must be a plain address on localhost. See "Tests" in README.md.`); };
  if (!address) return refuse('DATABASE_URL is not set');
  const url = URL.parse(address);
  if (!url || !/^postgres(ql)?:$/.test(url.protocol)) return refuse('DATABASE_URL is not a postgres:// address');
  if (!LOCAL.includes(url.hostname)) return refuse(`"${url.hostname}" is not this computer`);
  // Parameters can replace what stands before them: ?host=elsewhere wins over localhost.
  const extra = [...url.searchParams.keys()].filter((k) => k !== 'sslmode');
  if (extra.length) return refuse(`the parameter "${extra[0]}" is not allowed`);
  // The last word is the driver's own reading of the address, in case it differs from ours. This does not connect.
  if (!LOCAL.includes(new pg.Client({ connectionString: address }).host)) refuse('the database driver would connect to another computer');
}
