import React from 'react';
import { dal } from '@/shared/services/dal';
import ContactsClient from '@/features/contacts/components/ContactsClient';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function ContactsPage({ params }: PageProps) {
  await params;
  const contactsResult = await dal.getContacts();

  if (contactsResult.isErr) {
    throw new Error(contactsResult.error.message);
  }

  return <ContactsClient initialContacts={contactsResult.value} />;
}
