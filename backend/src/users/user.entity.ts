import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  // La migración original define username como VARCHAR(100) unique
  @Column({ length: 100 })
  username: string;

  @Column({ length: 255 })
  email: string;

  // select: false — no se incluye en SELECTs normales
  @Column({ select: false })
  password: string;

  @Column({ nullable: true })
  colppy_user_id: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;
}
