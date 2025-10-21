import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request as ExpressRequest } from 'express';      // import new module 

@Controller('positions')
export class PositionsController {
  constructor(private positionsService: PositionsService) {}

  // Get all users (protected)
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll() {
    return this.positionsService.getAll();
  }

  // Get single user by id (protected)
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.positionsService.findById(+id);
  }

  // Create position
  @UseGuards(JwtAuthGuard)
  @Post()
  async create( 
    @Request() req: ExpressRequest,    // Access request containing JWT user data 
    @Body() body: { position_code: string; position_name: string; }) {
    const id = (req.user as { id: number }).id;   // this 'id' comes from the JWT (user's id)
    return this.positionsService.createPositions(
      body.position_code,
      body.position_name,
      id,
    );
  }

  // Update user (protected)
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.positionsService.updatePositions(+id, body);
  }

  // Delete user (protected)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.positionsService.deletePositions(+id);
  }
}