import { IsInt, IsString, Max, MaxLength, Min } from 'class-validator';

export class ProgressDto {
  @IsInt()
  @Min(0)
  @Max(50)
  page!: number;
}

export class NoteDto {
  @IsString()
  @MaxLength(4000)
  text!: string;
}
