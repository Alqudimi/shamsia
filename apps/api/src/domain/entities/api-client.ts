import { ValidationError } from '../errors';

/** كيان عميل API — شريك موثوق يدخل البيانات مباشرة بمفتاح مُجزَّأ. */
export interface ApiClientProps {
  readonly id: string;
  readonly label: string;
  readonly keyHash: string;
  readonly createdAt: Date;
  lastUsedAt?: Date;
}

export class ApiClient {
  private constructor(private readonly props: ApiClientProps) {}

  static create(props: ApiClientProps): ApiClient {
    if (!props.label.trim()) {
      throw new ValidationError('اسم العميل مطلوب');
    }
    if (props.keyHash.length !== 64) {
      throw new ValidationError('تجزئة المفتاح يجب أن تكون SHA-256 بستة وستين حرفًا');
    }
    return new ApiClient({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get label(): string {
    return this.props.label;
  }

  get keyHash(): string {
    return this.props.keyHash;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get lastUsedAt(): Date | undefined {
    return this.props.lastUsedAt;
  }

  touch(now: Date): ApiClient {
    return new ApiClient({ ...this.props, lastUsedAt: now });
  }
}
