export const offices = [
  {
    name: 'Beverly Hills',
    street: '150 N Robertson Blvd, Suite 318',
    city: 'Beverly Hills, CA 90211',
    phone: '(424) 542-8881',
    href: 'tel:+14245428881',
  },
  {
    name: 'Newport Beach',
    street: '17 Corporate Plaza Dr, Suite 110',
    city: 'Newport Beach, CA 92660',
    phone: '(949) 209-8317',
    href: 'tel:+19492098317',
  },
]

export const options = {
  location: [...offices.map((office) => office.name), 'Virtual (California and New York)'],
  topic: ['Perimenopause', 'Menopause', 'Low testosterone', 'Longevity and peptides', 'Not sure yet'],
  time: ['Morning', 'Afternoon', 'Evening'],
}

export const fields = [
  { name: 'firstName', label: 'First name', type: 'text', autocomplete: 'given-name', max: 100 },
  { name: 'lastName', label: 'Last name', type: 'text', autocomplete: 'family-name', max: 100 },
  { name: 'email', label: 'Email', type: 'email', autocomplete: 'email', max: 254 },
  { name: 'phone', label: 'Mobile phone', type: 'tel', autocomplete: 'tel', max: 30 },
] as const

export type Consultation = {
  location: string
  topic: string
  firstName: string
  lastName: string
  email: string
  phone: string
  time: string
  consent: boolean
}
export type Errors = Partial<Record<keyof Consultation, string>>

// Rebuild from permitted fields so unknown input is never forwarded.
export function validate(value: unknown): { data: Consultation; errors: Errors } {
  const input = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const text = (key: string) => (typeof input[key] === 'string' ? input[key].trim() : '')
  const data = {
    location: text('location'),
    topic: text('topic'),
    firstName: text('firstName'),
    lastName: text('lastName'),
    email: text('email'),
    phone: text('phone'),
    time: text('time'),
    consent: input.consent === true,
  }
  const errors: Errors = {}
  if (!options.location.includes(data.location)) errors.location = 'Choose a location.'
  if (!options.topic.includes(data.topic)) errors.topic = 'Choose a topic or select “Not sure yet”.'
  for (const { name, label, max } of fields) {
    if (!data[name] || data[name].length > max || /\p{Cc}/u.test(data[name])) {
      errors[name] = 'Enter your ' + label.toLowerCase() + '.'
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.'
  if (!/^\+?[\d ().-]+$/.test(data.phone) || !/^\d{7,15}$/.test(data.phone.replace(/\D/g, ''))) {
    errors.phone = 'Enter a phone number with 7 to 15 digits.'
  }
  if (!options.time.includes(data.time)) errors.time = 'Choose a time.'
  if (!data.consent) errors.consent = 'Please confirm that we can contact you.'
  return { data, errors }
}
