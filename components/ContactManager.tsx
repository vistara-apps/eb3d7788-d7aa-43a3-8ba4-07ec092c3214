'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Phone, Mail, Edit2, Trash2, Save, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn, fadeInUp, slideInFromRight } from '@/lib/cn';
import { useAppStore } from '@/lib/store';
import { AlertContact } from '@/lib/types';
import toast from 'react-hot-toast';

interface ContactManagerProps {
  language: 'en' | 'es';
}

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(10, 'Valid phone number required'),
  email: z.string().email('Valid email required').optional().or(z.literal(''))
});

type ContactFormData = z.infer<typeof contactSchema>;

export function ContactManager({ language }: ContactManagerProps) {
  const { 
    alertContacts, 
    addAlertContact, 
    removeAlertContact, 
    updateAlertContact 
  } = useAppStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema)
  });

  const texts = {
    en: {
      title: 'Emergency Contacts',
      addContact: 'Add Contact',
      editContact: 'Edit Contact',
      name: 'Name',
      phone: 'Phone Number',
      email: 'Email (Optional)',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      noContacts: 'No emergency contacts added yet',
      addFirst: 'Add your first emergency contact',
      contactAdded: 'Contact added successfully',
      contactUpdated: 'Contact updated successfully',
      contactDeleted: 'Contact deleted successfully',
      confirmDelete: 'Are you sure you want to delete this contact?'
    },
    es: {
      title: 'Contactos de Emergencia',
      addContact: 'Agregar Contacto',
      editContact: 'Editar Contacto',
      name: 'Nombre',
      phone: 'Número de Teléfono',
      email: 'Email (Opcional)',
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      edit: 'Editar',
      noContacts: 'No se han agregado contactos de emergencia aún',
      addFirst: 'Agrega tu primer contacto de emergencia',
      contactAdded: 'Contacto agregado exitosamente',
      contactUpdated: 'Contacto actualizado exitosamente',
      contactDeleted: 'Contacto eliminado exitosamente',
      confirmDelete: '¿Estás seguro de que quieres eliminar este contacto?'
    }
  };

  const t = texts[language];

  const onSubmit = (data: ContactFormData) => {
    if (editingId) {
      // Update existing contact
      updateAlertContact(editingId, {
        name: data.name,
        phone: data.phone,
        email: data.email || undefined
      });
      toast.success(t.contactUpdated);
      setEditingId(null);
    } else {
      // Add new contact
      const newContact: AlertContact = {
        id: Date.now().toString(),
        name: data.name,
        phone: data.phone,
        email: data.email || undefined
      };
      addAlertContact(newContact);
      toast.success(t.contactAdded);
      setIsAdding(false);
    }
    reset();
  };

  const handleEdit = (contact: AlertContact) => {
    setEditingId(contact.id);
    setValue('name', contact.name);
    setValue('phone', contact.phone);
    setValue('email', contact.email || '');
    setIsAdding(false);
  };

  const handleDelete = (contactId: string) => {
    if (window.confirm(t.confirmDelete)) {
      removeAlertContact(contactId);
      toast.success(t.contactDeleted);
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    reset();
  };

  return (
    <motion.div 
      className="space-y-4"
      initial="initial"
      animate="animate"
      variants={{
        animate: {
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
    >
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between"
        {...fadeInUp}
      >
        <h3 className="text-lg font-semibold text-white">{t.title}</h3>
        {!isAdding && !editingId && (
          <motion.button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4" />
            {t.addContact}
          </motion.button>
        )}
      </motion.div>

      {/* Add/Edit Form */}
      <AnimatePresence>
        {(isAdding || editingId) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-4"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <h4 className="font-medium text-white">
                {editingId ? t.editContact : t.addContact}
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-white/80 mb-1">
                  {t.name}
                </label>
                <input
                  {...register('name')}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t.name}
                />
                {errors.name && (
                  <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-1">
                  {t.phone}
                </label>
                <input
                  {...register('phone')}
                  type="tel"
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+1 (555) 123-4567"
                />
                {errors.phone && (
                  <p className="text-red-400 text-sm mt-1">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-1">
                  {t.email}
                </label>
                <input
                  {...register('email')}
                  type="email"
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="contact@example.com"
                />
                {errors.email && (
                  <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="flex gap-2">
                <motion.button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Save className="w-4 h-4" />
                  {t.save}
                </motion.button>
                <motion.button
                  type="button"
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <X className="w-4 h-4" />
                  {t.cancel}
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contacts List */}
      <div className="space-y-3">
        <AnimatePresence>
          {alertContacts.length === 0 ? (
            <motion.div
              className="glass-card p-6 text-center"
              {...fadeInUp}
            >
              <Phone className="w-12 h-12 text-white/40 mx-auto mb-3" />
              <p className="text-white/60 mb-2">{t.noContacts}</p>
              <p className="text-white/40 text-sm">{t.addFirst}</p>
            </motion.div>
          ) : (
            alertContacts.map((contact, index) => (
              <motion.div
                key={contact.id}
                className="glass-card p-4"
                variants={slideInFromRight}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{contact.name}</h4>
                    <div className="flex items-center gap-2 text-white/70 text-sm mt-1">
                      <Phone className="w-3 h-3" />
                      <span>{contact.phone}</span>
                    </div>
                    {contact.email && (
                      <div className="flex items-center gap-2 text-white/70 text-sm mt-1">
                        <Mail className="w-3 h-3" />
                        <span>{contact.email}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <motion.button
                      onClick={() => handleEdit(contact)}
                      className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      onClick={() => handleDelete(contact.id)}
                      className="p-2 text-white/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
