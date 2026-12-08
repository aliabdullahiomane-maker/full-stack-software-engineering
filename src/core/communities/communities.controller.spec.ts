import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CommunitiesModule } from './communities.module';

describe('Communities endpoints', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [CommunitiesModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/communities creates a community', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/communities')
      .send({ name: 'Nairobi Devs', description: 'Local builders', type: 'public' })
      .expect(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.name).toBe('Nairobi Devs');
  });

  it('GET /api/communities lists communities', async () => {
    const res = await request(app.getHttpServer()).get('/api/communities').expect(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/communities?search= filters by name', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/communities?search=nairobi')
      .expect(200);
    expect(res.body.every((c: { name: string }) => /nairobi/i.test(c.name))).toBe(true);
  });

  it('GET /api/communities/:id returns one community', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/communities')
      .send({ name: 'Rust Club', description: 'Systems', type: 'private' });
    const res = await request(app.getHttpServer())
      .get(`/api/communities/${created.body.id}`)
      .expect(200);
    expect(res.body.name).toBe('Rust Club');
  });

  it('GET /api/communities/:id returns 404 for a missing id', async () => {
    await request(app.getHttpServer()).get('/api/communities/does-not-exist').expect(404);
  });
});
