import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ResourceModel, Resource, ResourceFilters } from '../models/resource.model';

export class ResourceController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const resource: Resource = req.body;
      const newResource = ResourceModel.create(resource);

      res.status(201).json({
        success: true,
        message: 'Resource created successfully',
        data: newResource
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters: ResourceFilters = {
        category: req.query.category as string,
        status: req.query.status as string,
        search: req.query.search as string
      };

      const resources = ResourceModel.findAll(filters);

      res.status(200).json({
        success: true,
        count: resources.length,
        data: resources
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const resource = ResourceModel.findById(id);

      if (!resource) {
        res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: resource
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const id = parseInt(req.params.id);
      const updates: Partial<Resource> = req.body;

      const updatedResource = ResourceModel.update(id, updates);

      if (!updatedResource) {
        res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Resource updated successfully',
        data: updatedResource
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const deleted = ResourceModel.delete(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Resource deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}
