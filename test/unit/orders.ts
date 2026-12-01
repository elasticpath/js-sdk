import { assert } from 'chai'
import nock from 'nock'
import { gateway as ElasticPathGateway } from '../../src'
import {
  ordersArray as orders,
  orderItemsArray as orderItems
} from '../factories'

const apiUrl = 'https://euwest.api.elasticpath.com/v2'

describe('ElasticPath orders', () => {
  it('should return an array of orders', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders')
      .reply(200, { data: orders })

    return ElasticPath.Orders.All().then(response => {
      assert.lengthOf(response.data, 4)
      assert.propertyVal(response.data[0], 'id', 'order-1')
    })
  })

  it('should return an array of orders from a specified customer', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a',
        'X-MOLTIN-CUSTOMER-TOKEN': 'testtoken'
      }
    })
      .get('/orders')
      .reply(200, { data: orders })

    return ElasticPath.Orders.All('testtoken').then(response => {
      assert.lengthOf(response.data, 4)
      assert.propertyVal(response.data[0], 'id', 'order-1')
    })
  })

  it('should return an array of orders and include associated items', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders')
      .query({
        include: 'items'
      })
      .reply(200, { data: orders })

    return ElasticPath.Orders.With('items')
      .All()
      .then(response => {
        assert.lengthOf(response.data, 4)
      })
  })

  it('should return an array of orders from a specified customer and include associated items', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a',
        'X-MOLTIN-CUSTOMER-TOKEN': 'testtoken'
      }
    })
      .get('/orders')
      .query({
        include: 'items'
      })
      .reply(200, { data: orders })

    return ElasticPath.Orders.With('items')
      .All('testtoken')
      .then(response => {
        assert.lengthOf(response.data, 4)
      })
  })

  it('should return a single order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders/order-1')
      .reply(200, orders[0])

    return ElasticPath.Orders.Get(orders[0].id).then(response => {
      assert.propertyVal(response, 'id', 'order-1')
      assert.propertyVal(response, 'status', 'complete')
    })
  })

  it('should return a single order include account and account_member', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders/order-1?include=account,account_member')
      .reply(200, orders[0])

    return ElasticPath.Orders.With(['account', 'account_member'])
      .Get(orders[0].id)
      .then((response: any) => {
        assert.propertyVal(response, 'id', 'order-1')
        assert.propertyVal(response, 'status', 'complete')
        assert.lengthOf(response.included.accounts, 1)
        assert.lengthOf(response.included.account_members, 1)
      })
  })

  it('should return a single order using a JWT', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a',
        'X-MOLTIN-CUSTOMER-TOKEN': 'testtoken'
      }
    })
      .get('/orders/order-1')
      .reply(200, orders[0])

    return ElasticPath.Orders.Get(orders[0].id, 'testtoken').then(response => {
      assert.propertyVal(response, 'id', 'order-1')
      assert.propertyVal(response, 'status', 'complete')
    })
  })

  it('should return an array of items from an order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders/order-1/items')
      .reply(200, orderItems[0])

    return ElasticPath.Orders.Items(orders[0].id).then(response => {
      assert.propertyVal(response, 'id', 'item-1')
      assert.propertyVal(response, 'product_id', 'product-1')
    })
  })

  it('should complete a payment for an order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .post('/orders/order-2/payments', {
        data: {
          gateway: 'braintree',
          method: 'purchase',
          payment: '3'
        }
      })
      .reply(201, {
        status: 'complete'
      })

    return ElasticPath.Orders.Payment(orders[1].id, {
      gateway: 'braintree',
      method: 'purchase',
      payment: '3'
    }).then(response => {
      assert.propertyVal(response, 'status', 'complete')
    })
  })

  it('should confirm a payment for an order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })
    const transactionId = '1'
    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .post('/orders/order-2/transactions/1/confirm', {
        data: {}
      })
      .reply(201, {
        status: 'complete'
      })

    return ElasticPath.Orders.Confirm(orders[1].id, transactionId, {}).then(
      response => {
        assert.propertyVal(response, 'status', 'complete')
      }
    )
  })

  it('should update an order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1', {
        data: {
          type: 'order',
          shipping: 'fulfilled'
        }
      })
      .reply(200, {
        shipping: 'fulfilled'
      })

    return ElasticPath.Orders.Update(orders[0].id, {
      shipping: 'fulfilled'
    }).then(response => {
      assert.propertyVal(response, 'shipping', 'fulfilled')
    })
  })

  it('should not persist the includes property after request', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders')
      .query({
        include: 'items'
      })
      .reply(200, { data: orders })

    return ElasticPath.Orders.With('items')
      .All()
      .then(() => {
        assert.notExists((ElasticPath.Orders as any).includes)
      })
  })

  it('should update a shipping group on an order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    const address = {
      first_name: 'John',
      last_name: 'Doe',
      line_1: '1 Main Street',
      city: 'Springfield',
      postcode: '12345',
      county: 'Hampden',
      region: 'MA',
      country: 'US'
    }

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1/shipping-groups/shipping-group-1', {
        data: {
          type: 'shipping_group',
          address,
          delivery_estimate: {
            start: '2026-09-10T00:00:00Z',
            end: '2026-09-17T00:00:00Z'
          }
        }
      })
      .reply(200, {
        data: {
          id: 'shipping-group-1',
          type: 'shipping_group',
          address
        }
      })

    return ElasticPath.Orders.UpdateShippingGroup('order-1', 'shipping-group-1', {
      address,
      delivery_estimate: {
        start: '2026-09-10T00:00:00Z',
        end: '2026-09-17T00:00:00Z'
      }
    }).then(response => {
      assert.propertyVal(response.data, 'id', 'shipping-group-1')
      assert.propertyVal(response.data.address, 'city', 'Springfield')
    })
  })

  it('should update an order shipping group with a start-only delivery estimate', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1/shipping-groups/shipping-group-1', {
        data: {
          type: 'shipping_group',
          tracking_reference: 'TRK-1',
          delivery_estimate: {
            start: '2026-09-10T00:00:00Z'
          }
        }
      })
      .reply(200, {
        data: {
          id: 'shipping-group-1',
          type: 'shipping_group',
          tracking_reference: 'TRK-1',
          delivery_estimate: {
            start: '2026-09-10T00:00:00Z'
          }
        }
      })

    return ElasticPath.Orders.UpdateShippingGroup('order-1', 'shipping-group-1', {
      tracking_reference: 'TRK-1',
      delivery_estimate: {
        start: '2026-09-10T00:00:00Z'
      }
    }).then(response => {
      assert.propertyVal(response.data, 'tracking_reference', 'TRK-1')
    })
  })

  it('should update the extended attributes and flow fields of an order item', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1/items/item-1', {
        data: {
          type: 'order_item',
          gift_message: 'Happy birthday',
          extended_attributes: {
            supplier_code: 'SUP-001',
            weight_g: null
          }
        }
      })
      .reply(200, {
        data: {
          id: 'item-1',
          type: 'order_item',
          gift_message: 'Happy birthday',
          extended_attributes: { supplier_code: 'SUP-001' }
        }
      })

    return ElasticPath.Orders.UpdateItem('order-1', 'item-1', {
      gift_message: 'Happy birthday',
      extended_attributes: { supplier_code: 'SUP-001', weight_g: null }
    }).then(response => {
      assert.propertyVal(response.data, 'id', 'item-1')
      assert.deepEqual(response.data.extended_attributes, {
        supplier_code: 'SUP-001'
      })
    })
  })

  it('should update several order items with options next to data', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1/items', {
        data: [
          {
            id: 'item-1',
            type: 'order_item',
            extended_attributes: { supplier_code: 'SUP-001' }
          },
          {
            id: 'item-2',
            type: 'order_item',
            gift_message: 'Hi',
            extended_attributes: {}
          }
        ],
        options: { update_all_or_nothing: true }
      })
      .reply(200, {
        data: [
          {
            id: 'item-1',
            type: 'order_item',
            extended_attributes: { supplier_code: 'SUP-001' }
          },
          { id: 'item-2', type: 'order_item', gift_message: 'Hi' }
        ]
      })

    return ElasticPath.Orders.UpdateItems(
      'order-1',
      [
        { id: 'item-1', extended_attributes: { supplier_code: 'SUP-001' } },
        { id: 'item-2', gift_message: 'Hi', extended_attributes: {} }
      ],
      { update_all_or_nothing: true }
    ).then(response => {
      assert.lengthOf(response.data, 2)
      assert.isUndefined(response.errors)
    })
  })

  it('should return per-item errors when update_all_or_nothing is false', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1/items', {
        data: [
          {
            id: 'item-1',
            type: 'order_item',
            extended_attributes: { gift: 'yes' }
          },
          {
            id: 'missing-item',
            type: 'order_item',
            extended_attributes: { gift: 'yes' }
          }
        ],
        options: { update_all_or_nothing: false }
      })
      .reply(200, {
        data: [{ id: 'item-1', type: 'order_item' }],
        errors: [
          {
            status: 404,
            title: 'Not Found',
            detail: 'The order item does not exist',
            meta: { id: 'missing-item', ids: ['missing-item'] }
          }
        ]
      })

    return ElasticPath.Orders.UpdateItems(
      'order-1',
      [
        { id: 'item-1', extended_attributes: { gift: 'yes' } },
        { id: 'missing-item', extended_attributes: { gift: 'yes' } }
      ],
      { update_all_or_nothing: false }
    ).then(response => {
      assert.lengthOf(response.data, 1)
      const errors = response.errors ?? []
      assert.lengthOf(errors, 1)
      assert.propertyVal(errors[0].meta, 'id', 'missing-item')
    })
  })

  it('should omit options and reject the whole request when an item fails', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1/items', {
        data: [
          {
            id: 'missing-item',
            type: 'order_item',
            extended_attributes: { gift: 'yes' }
          }
        ]
      })
      .reply(404, {
        errors: [
          {
            status: 404,
            title: 'Not Found',
            detail: 'The order item does not exist',
            meta: { id: 'missing-item', ids: ['missing-item'] }
          }
        ]
      })

    return ElasticPath.Orders.UpdateItems('order-1', [
      { id: 'missing-item', extended_attributes: { gift: 'yes' } }
    ]).then(
      () => assert.fail('expected the request to be rejected'),
      error => {
        assert.lengthOf(error.errors, 1)
        assert.propertyVal(error.errors[0], 'status', 404)
      }
    )
  })

  it('should send extended attributes when updating an order', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .put('/orders/order-1', {
        data: {
          type: 'order',
          extended_attributes: {
            procurement_id: 'P-1',
            is_gift: true,
            points: 3,
            old_key: null
          }
        }
      })
      .reply(200, {
        data: {
          id: 'order-1',
          type: 'order',
          extended_attributes: {
            procurement_id: 'P-1',
            is_gift: true,
            points: 3
          }
        }
      })

    return ElasticPath.Orders.Update('order-1', {
      extended_attributes: {
        procurement_id: 'P-1',
        is_gift: true,
        points: 3,
        old_key: null
      }
    }).then(response => {
      assert.deepEqual(response.data.extended_attributes, {
        procurement_id: 'P-1',
        is_gift: true,
        points: 3
      })
    })
  })

  it('should get orders attributes', () => {
    const ElasticPath = ElasticPathGateway({
      client_id: 'XXX'
    })

    // Intercept the API request
    nock(apiUrl, {
      reqheaders: {
        Authorization: 'Bearer a550d8cbd4a4627013452359ab69694cd446615a'
      }
    })
      .get('/orders/attributes')
      .reply(200, {})

    return ElasticPath.Orders.Attributes('1')
  })
})
