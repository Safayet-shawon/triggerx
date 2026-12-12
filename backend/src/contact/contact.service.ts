import { Injectable, Logger } from '@nestjs/common';
import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ContactDto } from './contact.dto';

/** Stores enquiries as JSON lines in ./data (swap for a database or an email provider when needed). */
@Injectable()
export class ContactService {
  private readonly log = new Logger(ContactService.name);
  private readonly dir = join(process.cwd(), 'data');

  async save(dto: ContactDto) {
    await mkdir(this.dir, { recursive: true });
    await appendFile(join(this.dir, 'enquiries.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...dto }) + '\n');
    this.log.log(`new enquiry from ${dto.name}`);
  }
}
