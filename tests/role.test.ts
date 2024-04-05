import request from 'supertest';
import app from '../src/app';

const agent = request.agent(app);

describe('Role Routes', () => {
  it('should fetch roles', async () => {
    const response = await agent.get('/api/roles');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('roles');
  });

  //   it('should create a role', async () => {
  //     const newRole = {
  //       name: 'EMPLOYEE',
  //       description: 'Description of Test Role',
  //     };

  //     const response = await agent.post('/api/roles').send(newRole);

  //     expect(response.status).toBe(201);
  //     expect(response.body).toHaveProperty(
  //       'message',
  //       'Role created successfully',
  //     );
  //     expect(response.body).toHaveProperty('role');
  //     expect(response.body.role).toHaveProperty('name', newRole.name);
  //   });

  //   it('should delete a role', async () => {
  //     const newRole = await agent.post('/api/roles').send({
  //       name: 'Role to Delete',
  //       description: 'Description of Role to Delete',
  //     });

  //     const response = await agent.delete(`/api/roles/${newRole.body.role.id}`);

  //     expect(response.status).toBe(200);
  //     expect(response.body).toHaveProperty(
  //       'message',
  //       'Role deleted successfully',
  //     );
  //   });
});
