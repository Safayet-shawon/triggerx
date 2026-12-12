import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ContactDto } from './contact.dto';
import { ContactService } from './contact.service';

@Controller('contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  async submit(@Body() dto: ContactDto) {
    await this.contact.save(dto);
    return { ok: true };
  }
}
