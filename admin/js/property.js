(function($, Vue) {

	const base_url = 'http://localhost/yii2/backend/';

	Vue.component('propertyValue', {
		props: ['property_id'],
	  	data: function () {
			return {
				values: [],
				newValue: "",
				currentId: null,
				isUpdate: false
			}
	  	},
	  	methods: {
	  		addValue: function(e) {
	  			e.preventDefault();
	  			if (this.newValue != "") {
		  			this.values.push({id: null, name: this.newValue});
		  			this.newValue = "";
	  			}
	  		},
	  		loadValue: function(e, index) {
	  			e.preventDefault();
	  			this.newValue = this.values[index].name;
	  			this.currentId = index;
	  			this.isUpdate = true;
	  		},
	  		removeValue: function(e, index) {
	  			e.preventDefault();
	  			this.values.splice(index, 1);
	  		},
	  		saveValue: function(e) {
	  			e.preventDefault();
	  			if (this.newValue != "") {
		  			this.values[this.currentId].name = this.newValue;
		  			this.currentId = null;
		  			this.newValue = "";
		  			this.isUpdate = false;
		  		}
	  		},
	  		/*
	  		 * Khởi tạo dữ liệu lúc đầu
	  		 */
	  		initValues: function() {
				axios(base_url+'property-value/values-json?property_id='+this.property_id).then(function(response) {
					this.values = response.data;
		  		}.bind(this)).catch(function(error) {
		  			console.log(error);
		  		});
			}
	  	},
	  	created: function() {
	  		/*
	  		 * Nếu thuộc tính đã tồn tại thì lấy các giá trị của thuộc tính và hiển thị
	  		 */
	  		if (this.property_id)
	  			this.initValues();
	  	},
	  	template: '#property-value-template'
	});

	Vue.component('productProperty', {
		props: ['product_id'],	
		data: function() {
			return {

				hadValueStr: false,

				/* Dữ liệu mẫu == Danh sách tất cả các giá trị thuộc tính được lấy từ properties
				 * 	[{
				 		"id": 		1,
				 		"path": 	"",
				 		"value": 	[1,2,3],
				 		"price": 	200000
				 * 	}]
				 */
				valueStr: [],

				/* Dữ liệu mẫu == Danh sách các thuộc tính có sẵn trên website
				 * 	[{
		         *      "id": 		1,
		         *      "name": 	"Màu sắc",
		         *      "selected": false,
		         *      "data": [
		         *      	{"id": 1, "name": "Đỏ", "selected": false},
		         *      	{"id": 2, "name": "Xanh", "selected": false},
		         *      	{"id": 3, "name": "Vàng", "selected": false}
		         *      ]
		         *  }];
				 */			
				properties: [],

				/* Danh sách các thuộc tính được thêm làm thuộc tính của sản phẩm */
				selectedProperties: [],


				/* Danh sách ảnh làm thumbnail */
				thumbs: [],
				/* Giá trị được cập nhật ảnh ở thời điểm hiện tại */
				current_value: [],
				/* Đường dẫn ảnh được chọn ở thời điểm hiện tại */
				current_img: null
			}
		},
		methods: {

			/*====================THÊM THUỘC TÍNH VÀ GIÁ TRỊ CHO SẢN PHẨM==================*/
			/*
			 * Thêm giá trị đã chọn vào mảng data của thuộc tính sở hữu giá trị đã chọn
			 * vào mảng selectedProperties (Thuộc tính đã chọn)
			 */
			addValue: function(e, value_id) {
				e.preventDefault();
				var _temp = this.getValue(value_id);

				//Thêm giá trị vào selectedProperties
				this.selectedProperties.forEach(function(iprop) {
					if (iprop.id == _temp.iprop.id) {
						iprop.data.push(_temp.ival);
					}
				});

				//Cập nhật trạng thái selected của giá trị thành TRUE
				this.updateValueStatus(_temp.ival.id, true);

				this.getValueStr();
				//console.log(this.selectedProperties);
			},

			/*
			 * Trả thông tin thuộc tính và giá trị theo ID giá trị
			 */
			getValue: function(value_id) {
				var _value = null,
					_property = null;

				this.properties.forEach(function(ele) {
					if (_value == null) {
						_value = ele.data.find(function(idata) {
							return idata.id == value_id;
						});
						_property = ele;
					}
				});

				return {iprop: _property, ival: _value};
			},

			/*
			 * Thêm một thuộc tính rỗng vào danh sách
			 * các thuộc tính được chọn
			 */
			addProperty: function(e) {
				e.preventDefault();

				var _property = this.properties.find(function(ele) {
					return !ele.selected;
				});

				this.selectedProperties.push({
					id: _property.id,
					name: _property.name,
					data: []
				});

				this.updatePropertyStatus(_property.id, true);
			},

			removeProperty: function(e, property_id) {
				e.preventDefault();

				this.selectedProperties.forEach(function(ele, index) {
					if (ele.id == property_id) {
						this.selectedProperties.splice(index, 1);
					}
				}, this);
				this.updatePropertyStatus(property_id, false);
				this.resetValueStatus(property_id);
				this.getValueStr();
			},

			/*
			 * Cập nhật trạng thái được chọn của 1 thuộc tính
			 * để biết trạng thái đó đã được thêm hay chưa
			 */
			updatePropertyStatus: function(property_id, val) {
				this.properties.forEach(function(ele) {
					if (ele.id == property_id) {
						ele.selected = val;
					}
				});
			},

			/*
			 * Cập nhật trạng thái được chọn của 1 giá trị
			 * để biết trạng thái đó đã được thêm hay chưa
			 */
			updateValueStatus: function(value_id, val) {
				this.properties.forEach(function(ele) {
					ele.data.forEach(function(idata) {
						if (idata.id == value_id) {
							idata.selected = val;
						}
					});
				});
			},

			/*
			 * Cập nhật trạng thái các giá trị của 1 thuộc tính theo ID thuộc tính
			 */
			resetValueStatus: function(property_id) {
				this.properties.forEach(function(ele) {
					if (ele.id == property_id) {
						ele.data.forEach(function(idata) {
							idata.selected = false;
						});
					}
				});
			},


			/*
			 * Lấy Data(Các giá trị thuộc tính) của 1 thuộc tính cụ thể theo Id
			 */
			getPropertyData: function(property_id) {
				var _property = this.properties.find(function(ele) {
					return ele.id == property_id;
				});

				return _property.data;
			},

			/*====================Sự kiện==================*/

			removeValue: function(e) {
				this.selectedProperties.forEach(function(n, index) {
					n.data.forEach(function(ele, index) {
						if (ele.id == e.currentTarget.dataset.id) {
							n.data.splice(index, 1);
						}
					});
				});

				this.updateValueStatus(e.currentTarget.dataset.id, false);
				this.getValueStr();
			},

			changeProperty: function(e, old_property_id) {
				var _property = this.properties.find(function(n) {
					return e.target.value == n.id;
				});
				// console.log(123);
				this.selectedProperties.forEach(function(n, index) {
					if (n.id == old_property_id) {
						n.id = _property.id;
						n.name = _property.name;
						n.data = [];
					}
				});
				this.updatePropertyStatus(_property.id, true);
				this.updatePropertyStatus(old_property_id, false);
				this.resetValueStatus(old_property_id);
				this.getValueStr();
			},

			/*====================Phần tạo mã thuộc tính==================*/

			/*
			 * Xóa 1 mã đơn hàng
			 */
			removeValueStr: function(e, val) {
				e.preventDefault();
				this.valueStr.splice(this.valueStr.indexOf(val), 1);
			},

			/*
			 * Lấy dữ liệu thông tin giá trị theo chuỗi mã id đặt hàng
			 * # val chuỗi mã đặt hàng
			 */
			getValuesByStr: function(val) {
				var _value_arr = [],
					_str_arr = val.value;

				/*
				 * Tìm các giá trị có ID trong chuỗi mã để trả về
				 * Dùng hàm này để sắp xếp thuộc tính được chọn theo thứ tự thuộc tính được chọn
				 */
				_str_arr.forEach(function(n) {
					this.properties.forEach(function(ele) {
						ele.data.forEach(function(idata) {
							if (n == idata.id) {
								_value_arr.push(idata);
							}
						});
					});
				}, this);

				return _value_arr;
			},

			/* 
			 * Tạo ra các mã giá trị để đặt hàng được sinh tự động
			 * theo thuộc tính khi thuộc tính được chọn để đặt hàng
			 */
			getValueStr: function() {
				var tmp_value = [],
					tmp_arr = [];

				/*[{
			 		"id": 		1,
			 		"path": 	"",
			 		"value": 	[1,2,3],
			 		"price": 	200000
				}]*/

				this.selectedProperties.forEach(function(idata) {
					if (idata.data.length > 0) {
						if (tmp_value.length == 0) {
							//Nếu mảng id đặt hàng rỗng
							idata.data.forEach(function(row) {
								tmp_arr.push({
										 		"id": null,
										 		"path": null,
										 		"value": [row.id],
										 		"price": null
											});
							});
						} else {
							//Nếu mảng id đặt hàng có dữ liệu
							tmp_value.forEach(function(tmp) {
								idata.data.forEach(function(row) {
									/*
									 * Tạo 1 phần tử mới từ biến tmp rồi thêm giá trị vào trường value
									 * Sử dụng JSON để tạo ra phần tử JSON tránh trỏ vào cùng 1 phần tử
									 */
									var new_tmp = JSON.parse(JSON.stringify(tmp));
									new_tmp.value.push(row.id);
									tmp_arr.push(new_tmp);
								});
							});
						}

						tmp_value = tmp_arr;
						tmp_arr = [];
					}
				});

				//console.log(tmp_value);
				this.valueStr = tmp_value;
			},
			/*
			 * ids xác định xem record nào được cập nhật
			 * attrs các thuộc tính được cập nhật
			 */
			updateValueStr: function(event, ids) {
				var _value_str = this.valueStr.find(function(row) {
					var tmp = true;
					row.value.forEach(function(item) {
						if (ids.indexOf(item) < 0)
							tmp = false;
					});

					return tmp;
				});
				_value_str.price = event.currentTarget.value;
				//console.log(this.valueStr);
			},
			initProperty: function() {
				var submit_url = base_url+'product/property-json';

				if (this.product_id)
					submit_url += "?id="+this.product_id;

				axios(submit_url).then(function(response) {
					this.properties = response.data.properties;
					this.selectedProperties = response.data.selected_properties;
					this.valueStr = response.data.order_values;
					if (response.data.order_values.length > 0) {
						this.hadValueStr = true;
					}
					//console.log(response.data.order_values);

		  		}.bind(this)).catch(function(error) {
		  			console.log(error);
		  		});
			},
			/*
			 * Liệt kê hình ảnh ở modal box để chọn
			 */
			listThumb: function(event, value_arr) {
				event.preventDefault();

				/* Lấy danh sách các đường dẫn ảnh cho vào mảng tạm tmp */
				var tmp = [];
				$('#list_imgs img').each(function(n, ele) {
					tmp.push($(ele).attr("src"));
				});
				this.thumbs = tmp;
				this.current_value = value_arr;

				//console.log(this.thumbs);
				$('#chose_modal').modal('show');
			},

			/*
			 * Chọn ảnh để cập nhật
			 */
			choseImg: function(event) {
				event.preventDefault();
				this.current_img = event.target.src;
			},

			/*
			 * Cập ảnh cho các bản ghi đặt hàng
			 */
			updateValuePath: function() {
				var ids = this.current_value;
				var _value_str = this.valueStr.find(function(row) {
					var tmp = true;
					row.value.forEach(function(item) {
						if (ids.indexOf(item) < 0)
							tmp = false;
					});

					return tmp;
				});
				_value_str.path = this.current_img;
				this.current_img = null;
				this.current_value = [];
				$('#chose_modal').modal('hide');
				//alert(_value_str.path);
				//console.log(this.valueStr);
			},
		},
		computed: {
			/*
			 * Trả về số lượng thuộc tính đã chọn có data
			 */
			hasData: function() {
				return this.selectedProperties.filter(function(n) {
					return n.data.length > 0;
				});
			},
			valueJson: function() {
				return JSON.stringify(this.valueStr);
			}
		},
		created: function() {
			this.initProperty();
		},
		template: '#product-property-template'
	});

	var app = new Vue({
		el: '#app',
		data: {},
		methods: {}
	});

})(jQuery, Vue);