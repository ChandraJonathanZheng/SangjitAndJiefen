// Railway project for the Sangjit API: the .NET API and its Postgres, both in Singapore
// (closest Railway region to users in Indonesia, and the API talks to the database over
// Railway's private network instead of the internet).
//
//   cd .railway && npm install
//   railway config plan      # preview
//   railway config apply     # create / update the project
import { defineRailway, github, postgres, project, service } from 'railway/iac';

const SINGAPORE = 'asia-southeast1-eqsg3a';

export default defineRailway(() => {
  const db = postgres('postgres', {
    region: SINGAPORE,
    // The wedding data lives here: keep daily backups of the volume.
    volume: { backupSchedules: ['DAILY'] },
  });

  const api = service('api', {
    source: github('ChandraJonathanZheng/sangjitandjiefen', { rootDirectory: 'backend/Sangjit.Api' }),
    build: { builder: 'DOCKERFILE', dockerfilePath: 'backend/Sangjit.Api/Dockerfile' },
    // Runs once per deploy, before the new version takes traffic.
    preDeploy: 'dotnet Sangjit.Api.dll --migrate',
    healthcheck: '/health',
    healthcheckTimeout: 60,
    replicas: { [SINGAPORE]: 1 },
    env: {
      ASPNETCORE_ENVIRONMENT: 'Production',
      // Private-network URL of the Postgres service (postgres.railway.internal).
      ConnectionStrings__Default: db.env.DATABASE_URL,
      // Railway's edge overwrites X-Real-IP with the caller's address on every request.
      ClientIpHeader: 'X-Real-IP',
    },
  });

  return project('sangjit', { resources: [db, api] });
});
