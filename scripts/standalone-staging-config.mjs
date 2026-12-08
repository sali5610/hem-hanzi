// Explicit standalone QA/staging configuration. No deploy is executed here.
export const STAGING_WORKER="hem-hanzi";
export const STAGING_DB="hem-hanzi-staging";
export const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function stagingConfig(env) {
  const profile=env.HH_STANDALONE_PROFILE||"qa";
  if(profile==="qa")return {name:"hem-hanzi-portability-qa",workers_dev:false,preview_urls:false};
  if(profile!=="staging")throw Error("Only qa and staging builds are supported");
  const id=env.HH_STAGING_D1_ID;
  if(typeof id!=="string"||!UUID.test(id)||id==="00000000-0000-4000-8000-000000000000")throw Error("Dedicated staging D1 UUID required");
  return {name:STAGING_WORKER,workers_dev:true,preview_urls:false,keep_vars:true,d1_databases:[{binding:"HH_AUTH_DB",database_name:STAGING_DB,database_id:id}]};
}
