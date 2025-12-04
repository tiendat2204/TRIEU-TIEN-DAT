import db from '../config/database';

export interface Resource {
  id?: number;
  name: string;
  description?: string;
  category?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ResourceFilters {
  category?: string;
  status?: string;
  search?: string;
}

export class ResourceModel {
  static create(resource: Resource): Resource {
    const stmt = db.prepare(`
      INSERT INTO resources (name, description, category, status)
      VALUES (@name, @description, @category, @status)
    `);

    const result = stmt.run({
      name: resource.name,
      description: resource.description || null,
      category: resource.category || null,
      status: resource.status || 'active'
    });

    return this.findById(result.lastInsertRowid as number)!;
  }

  static findAll(filters?: ResourceFilters): Resource[] {
    let query = 'SELECT * FROM resources WHERE 1=1';
    const params: any = {};

    if (filters?.category) {
      query += ' AND category = @category';
      params.category = filters.category;
    }

    if (filters?.status) {
      query += ' AND status = @status';
      params.status = filters.status;
    }

    if (filters?.search) {
      query += ' AND (name LIKE @search OR description LIKE @search)';
      params.search = `%${filters.search}%`;
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    return stmt.all(params) as Resource[];
  }

  static findById(id: number): Resource | undefined {
    const stmt = db.prepare('SELECT * FROM resources WHERE id = ?');
    return stmt.get(id) as Resource | undefined;
  }

  static update(id: number, resource: Partial<Resource>): Resource | null {
    const updateFields: string[] = [];
    const params: any = { id };

    if (resource.name !== undefined) {
      updateFields.push('name = @name');
      params.name = resource.name;
    }
    if (resource.description !== undefined) {
      updateFields.push('description = @description');
      params.description = resource.description;
    }
    if (resource.category !== undefined) {
      updateFields.push('category = @category');
      params.category = resource.category;
    }
    if (resource.status !== undefined) {
      updateFields.push('status = @status');
      params.status = resource.status;
    }

    if (updateFields.length === 0) {
      return this.findById(id) || null;
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');

    const query = `
      UPDATE resources 
      SET ${updateFields.join(', ')}
      WHERE id = @id
    `;

    const stmt = db.prepare(query);
    const result = stmt.run(params);

    if (result.changes === 0) {
      return null;
    }

    return this.findById(id) || null;
  }

  static delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM resources WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
