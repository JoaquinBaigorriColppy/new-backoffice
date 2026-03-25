import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('plan')
export class Plan {
  @PrimaryColumn()
  idPlan: number;

  @Column({ nullable: true })
  nombre: string;

  @Column({ nullable: true })
  tipo: string;

  @Column({ nullable: true })
  precio: number;

  @Column({ nullable: true })
  precio_siniva: number;

  @Column({ nullable: true })
  precio_anual_siniva: number;
}
